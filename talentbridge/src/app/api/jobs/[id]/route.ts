import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateCandidateMatch } from "@/lib/ai-engine";
import { safeJsonParse } from "@/lib/constants";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();

  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      employer: {
        select: {
          id: true,
          name: true,
          companyName: true,
          companyVerified: true,
          companyWebsite: true,
        },
      },
    },
  });

  if (!job) {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }

  const requiredSkills = safeJsonParse<string[]>(job.requiredSkills, []);
  const preferredSkills = safeJsonParse<string[]>(job.preferredSkills, []);

  let matchScore: number | null = null;
  let matchBreakdown = null;
  let existingApplication = null;

  if (user?.role === "CANDIDATE") {
    if (user.candidateProfile) {
      const res = calculateCandidateMatch(
        {
          skills: safeJsonParse<string[]>(user.candidateProfile.skills, []),
          experienceYears: user.candidateProfile.experienceYears,
          educationLevel: user.candidateProfile.educationLevel,
          certifications: safeJsonParse<string[]>(
            user.candidateProfile.certifications,
            []
          ),
        },
        {
          requiredSkills,
          preferredSkills,
          minExperienceYears: job.minExperienceYears,
          educationRequired: job.educationRequired,
        }
      );
      matchScore = res.matchScore;
      matchBreakdown = res.breakdown;
    }

    existingApplication = await prisma.application.findUnique({
      where: {
        jobId_candidateId: { jobId: job.id, candidateId: user.id },
      },
      select: { id: true, status: true, createdAt: true },
    });
  }

  return NextResponse.json({
    job: {
      ...job,
      requiredSkills,
      preferredSkills,
      companyVerified: job.employer.companyVerified,
      companyWebsite: job.employer.companyWebsite,
      matchScore,
      matchBreakdown,
      existingApplication,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  if (!user || user.role !== "EMPLOYER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const job = await prisma.job.findUnique({ where: { id } });
  if (!job || job.employerId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json();
  const updated = await prisma.job.update({
    where: { id },
    data: {
      ...(body.status && { status: String(body.status) }),
      ...(body.title && { title: String(body.title).trim() }),
    },
  });

  return NextResponse.json({ job: updated });
}
