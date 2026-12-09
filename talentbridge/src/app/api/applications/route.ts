import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateCandidateMatch } from "@/lib/ai-engine";
import { safeJsonParse } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get("jobId");

  if (user.role === "CANDIDATE") {
    const applications = await prisma.application.findMany({
      where: { candidateId: user.id },
      include: {
        job: {
          include: {
            employer: {
              select: {
                companyName: true,
                companyVerified: true,
                name: true,
              },
            },
          },
        },
        events: { orderBy: { createdAt: "asc" } },
        interview: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    const formatted = applications.map((app) => ({
      ...app,
      matchBreakdown: safeJsonParse(app.matchBreakdown, {}),
      job: {
        ...app.job,
        requiredSkills: safeJsonParse<string[]>(app.job.requiredSkills, []),
        preferredSkills: safeJsonParse<string[]>(app.job.preferredSkills, []),
      },
    }));

    return NextResponse.json({ applications: formatted });
  }

  // Employer: ranked candidates across their jobs (or specific jobId)
  const applications = await prisma.application.findMany({
    where: {
      job: { employerId: user.id },
      ...(jobId && jobId !== "ALL" ? { jobId } : {}),
    },
    include: {
      job: true,
      candidate: {
        include: { candidateProfile: true },
      },
      events: { orderBy: { createdAt: "asc" } },
      interview: true,
    },
    orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
  });

  const formatted = applications.map((app, idx) => {
    const profile = app.candidate.candidateProfile;
    const isAnon = app.anonymousMode;
    return {
      id: app.id,
      jobId: app.jobId,
      jobTitle: app.job.title,
      status: app.status,
      matchScore: app.matchScore,
      matchBreakdown: safeJsonParse(app.matchBreakdown, {}),
      coverNote: app.coverNote,
      anonymousMode: isAnon,
      rank: idx + 1,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
      events: app.events,
      interview: app.interview,
      candidate: {
        id: app.candidate.id,
        displayName: isAnon
          ? `Candidate #${app.id.slice(-4).toUpperCase()}`
          : app.candidate.name,
        email: isAnon ? "Hidden (Anonymous Mode)" : app.candidate.email,
        location: app.candidate.location,
        headline: profile?.headline || app.candidate.title || "Applicant",
        skills: safeJsonParse<string[]>(profile?.skills, []),
        experienceYears: profile?.experienceYears ?? 0,
        educationLevel: profile?.educationLevel ?? "BACHELORS",
        certifications: safeJsonParse<string[]>(profile?.certifications, []),
        atsScore: profile?.atsScore ?? null,
        resumeFileName: profile?.resumeFileName ?? null,
        resumeFileUrl: app.resumeSnapshotUrl || profile?.resumeFileUrl || null,
        resumeText: profile?.resumeText ?? null,
        videoIntroUrl: app.videoSnapshotUrl || profile?.videoIntroUrl || null,
        videoIntroDuration: profile?.videoIntroDuration ?? null,
      },
    };
  });

  return NextResponse.json({ applications: formatted });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Please sign in as a Candidate to apply." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const jobId = String(body.jobId || "");
    const coverNote = body.coverNote ? String(body.coverNote).trim() : null;
    const anonymousMode = Boolean(body.anonymousMode);

    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || job.status !== "OPEN") {
      return NextResponse.json(
        { error: "This role is no longer accepting applications." },
        { status: 404 }
      );
    }

    const existing = await prisma.application.findUnique({
      where: { jobId_candidateId: { jobId, candidateId: user.id } },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You have already applied to this position." },
        { status: 409 }
      );
    }

    const profile = user.candidateProfile;
    const { matchScore, breakdown } = calculateCandidateMatch(
      {
        skills: safeJsonParse<string[]>(profile?.skills, []),
        experienceYears: profile?.experienceYears ?? 0,
        educationLevel: profile?.educationLevel ?? "BACHELORS",
        certifications: safeJsonParse<string[]>(profile?.certifications, []),
      },
      {
        requiredSkills: safeJsonParse<string[]>(job.requiredSkills, []),
        preferredSkills: safeJsonParse<string[]>(job.preferredSkills, []),
        minExperienceYears: job.minExperienceYears,
        educationRequired: job.educationRequired,
      }
    );

    const application = await prisma.application.create({
      data: {
        jobId,
        candidateId: user.id,
        status: "SUBMITTED",
        matchScore,
        matchBreakdown: JSON.stringify(breakdown),
        coverNote,
        resumeSnapshotUrl: profile?.resumeFileUrl ?? null,
        videoSnapshotUrl: profile?.videoIntroUrl ?? null,
        anonymousMode,
        events: {
          create: {
            stage: "SUBMITTED",
            note: anonymousMode
              ? "Application submitted in Anonymous Fair-Hiring Mode."
              : "Application & profile submitted via TalentBridge.",
            actorName: anonymousMode ? "Anonymous Candidate" : user.name,
          },
        },
      },
      include: {
        events: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: job.employerId,
        title: `New Application (${matchScore}% Match)`,
        message: `${
          anonymousMode ? "An anonymous candidate" : user.name
        } applied for ${job.title}.`,
        type: "APPLICATION",
        link: "/employer/dashboard",
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    console.error("Apply error:", err);
    return NextResponse.json(
      { error: "Failed to submit application." },
      { status: 500 }
    );
  }
}
