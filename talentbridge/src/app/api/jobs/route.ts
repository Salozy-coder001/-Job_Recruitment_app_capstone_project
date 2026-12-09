import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateCandidateMatch, normalizeSkillList } from "@/lib/ai-engine";
import { safeJsonParse } from "@/lib/constants";
import { ensureDatabaseSeeded } from "@/lib/seed-data";

export async function GET(req: NextRequest) {
  await ensureDatabaseSeeded();
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const workMode = searchParams.get("workMode") || "";
  const employerOnly = searchParams.get("mine") === "true";

  const jobs = await prisma.job.findMany({
    where: {
      ...(employerOnly && user?.role === "EMPLOYER"
        ? { employerId: user.id }
        : { status: "OPEN" }),
      ...(workMode && workMode !== "ALL" ? { workMode } : {}),
    },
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
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Candidate applied jobs & profile for personalized recommendations
  let appliedJobIds = new Set<string>();
  let appliedTitles: string[] = [];
  if (user?.role === "CANDIDATE") {
    const myApps = await prisma.application.findMany({
      where: { candidateId: user.id },
      include: { job: { select: { title: true } } },
    });
    appliedJobIds = new Set(myApps.map((a) => a.jobId));
    appliedTitles = myApps.map((a) => a.job.title.toLowerCase());
  }

  const candProfile = user?.candidateProfile;
  const candInput = candProfile
    ? {
        skills: safeJsonParse<string[]>(candProfile.skills, []),
        experienceYears: candProfile.experienceYears,
        educationLevel: candProfile.educationLevel,
        certifications: safeJsonParse<string[]>(candProfile.certifications, []),
      }
    : null;

  const enriched = jobs
    .map((job) => {
      const requiredSkills = safeJsonParse<string[]>(job.requiredSkills, []);
      const preferredSkills = safeJsonParse<string[]>(job.preferredSkills, []);

      let matchScore: number | null = null;
      let matchBreakdown = null;
      let recommendationBoost = 0;

      if (candInput) {
        const res = calculateCandidateMatch(candInput, {
          requiredSkills,
          preferredSkills,
          minExperienceYears: job.minExperienceYears,
          educationRequired: job.educationRequired,
        });
        matchScore = res.matchScore;
        matchBreakdown = res.breakdown;

        // Subtle personalization boost if title overlaps previous applications
        const jobTitleWords = job.title.toLowerCase().split(/\s+/);
        if (
          appliedTitles.some((t) =>
            jobTitleWords.some((w) => w.length > 3 && t.includes(w))
          )
        ) {
          recommendationBoost = 3;
        }
      }

      return {
        id: job.id,
        title: job.title,
        companyName: job.companyName,
        companyVerified: job.employer.companyVerified,
        companyWebsite: job.employer.companyWebsite,
        location: job.location,
        workMode: job.workMode,
        employmentType: job.employmentType,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        currency: job.currency,
        description: job.description,
        requiredSkills,
        preferredSkills,
        minExperienceYears: job.minExperienceYears,
        educationRequired: job.educationRequired,
        status: job.status,
        createdAt: job.createdAt,
        applicantCount: job._count.applications,
        alreadyApplied: appliedJobIds.has(job.id),
        matchScore,
        matchBreakdown,
        recommendationRank: (matchScore ?? 0) + recommendationBoost,
      };
    })
    .filter((job) => {
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });

  if (candInput && !employerOnly) {
    enriched.sort((a, b) => b.recommendationRank - a.recommendationRank);
  }

  return NextResponse.json({ jobs: enriched });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json(
        { error: "Employer authentication required." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const location = String(body.location || "Remote").trim();

    if (!title || !description) {
      return NextResponse.json(
        { error: "Job title and description are required." },
        { status: 400 }
      );
    }

    const requiredSkills = Array.isArray(body.requiredSkills)
      ? normalizeSkillList(body.requiredSkills.map(String))
      : normalizeSkillList(
          String(body.requiredSkills || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );

    const preferredSkills = Array.isArray(body.preferredSkills)
      ? normalizeSkillList(body.preferredSkills.map(String))
      : normalizeSkillList(
          String(body.preferredSkills || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );

    const job = await prisma.job.create({
      data: {
        employerId: user.id,
        title,
        companyName: user.companyName || user.name,
        location,
        workMode: String(body.workMode || "HYBRID"),
        employmentType: String(body.employmentType || "FULL_TIME"),
        salaryMin: body.salaryMin ? Number(body.salaryMin) : null,
        salaryMax: body.salaryMax ? Number(body.salaryMax) : null,
        currency: String(body.currency || "USD"),
        description,
        requiredSkills: JSON.stringify(requiredSkills),
        preferredSkills: JSON.stringify(preferredSkills),
        minExperienceYears: Math.max(0, Number(body.minExperienceYears || 0)),
        educationRequired: String(body.educationRequired || "BACHELORS"),
        status: "OPEN",
      },
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    console.error("Create job error:", err);
    return NextResponse.json(
      { error: "Failed to create job." },
      { status: 500 }
    );
  }
}
