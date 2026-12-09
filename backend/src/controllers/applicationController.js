import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import { calculateCandidateMatch } from "../services/aiService.js";
import { safeJsonParse } from "../utils/helpers.js";

const STATUS_LABELS = {
  APPLIED: "Applied",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview Scheduled",
  ACCEPTED: "Offer Accepted",
  REJECTED: "Not Selected",
};

export async function applyForJob(req, res) {
  try {
    const { jobId, coverLetter, resumeId, anonymousMode = false } = req.body;
    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required." });
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: true,
        jobSkills: { include: { skill: true } },
      },
    });
    if (!job || job.status !== "OPEN") {
      return res
        .status(404)
        .json({ error: "This job is not accepting applications." });
    }

    // Prevent a vendor from applying as a customer to their own vendor listing
    if (
      job.company.userId === req.user.id ||
      (req.user.companyProfile && job.companyId === req.user.companyProfile.id)
    ) {
      return res.status(403).json({
        error:
          "Vendors cannot apply to their own job listings. You can apply to other vendors' opportunities.",
      });
    }

    const existing = await prisma.application.findUnique({
      where: { jobId_userId: { jobId, userId: req.user.id } },
    });
    if (existing) {
      return res
        .status(409)
        .json({ error: "You have already applied for this job." });
    }

    const profile = req.user.jobSeekerProfile;
    const reqSkills = job.jobSkills
      .filter((js) => js.required)
      .map((js) => js.skill.name);
    const prefSkills = job.jobSkills
      .filter((js) => !js.required)
      .map((js) => js.skill.name);

    const { matchScore, breakdown } = calculateCandidateMatch(
      {
        skills: (profile?.userSkills || []).map((us) => us.skill.name),
        experienceYears: profile?.experienceYears ?? 0,
        educationLevel: profile?.educationLevel ?? "BACHELORS",
        certifications: safeJsonParse(profile?.certifications, []),
      },
      {
        requiredSkills: reqSkills,
        preferredSkills: prefSkills,
        minExperienceYears: job.minExperienceYears,
        educationRequired: job.educationRequired,
      }
    );

    const primaryResume =
      resumeId ||
      (
        await prisma.resume.findFirst({
          where: { userId: req.user.id },
          orderBy: { createdAt: "desc" },
        })
      )?.id ||
      null;

    const initialTimeline = [
      {
        status: "APPLIED",
        note: anonymousMode
          ? "Application submitted in Anonymous Fair-Hiring Mode."
          : "Application and CV submitted via TalentBridge.",
        actor: anonymousMode ? "Anonymous Candidate" : req.user.name,
        timestamp: new Date().toISOString(),
      },
    ];

    const application = await prisma.application.create({
      data: {
        jobId,
        userId: req.user.id,
        resumeId: primaryResume,
        coverLetter: coverLetter ? String(coverLetter).trim() : null,
        status: "APPLIED",
        matchScore,
        matchBreakdown: JSON.stringify(breakdown),
        anonymousMode: Boolean(anonymousMode),
        timeline: JSON.stringify(initialTimeline),
      },
    });

    await prisma.notification.create({
      data: {
        userId: job.company.userId,
        title: `New Application (${matchScore}% Match)`,
        message: `${
          anonymousMode ? "An anonymous candidate" : req.user.name
        } applied for ${job.title}.`,
        type: "APPLICATION",
        link: "/employer/applicants",
      },
    });

    return res.status(201).json({ application });
  } catch (err) {
    console.error("Apply error:", err);
    return res.status(500).json({ error: "Failed to submit application." });
  }
}

export async function listApplications(req, res) {
  const segments = getUserSegments(req.user);
  const requestedSegment = String(
    req.query.segment || segments.activeSegment || ""
  ).toUpperCase();

  // Customer segment: applications submitted by this user to other vendors
  if (
    requestedSegment === "CUSTOMER" ||
    (!segments.vendor && !segments.admin)
  ) {
    const apps = await prisma.application.findMany({
      where: { userId: req.user.id },
      include: {
        job: { include: { company: true } },
        interview: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return res.json({
      segment: "CUSTOMER",
      applications: apps.map((a) => ({
        ...a,
        matchBreakdown: safeJsonParse(a.matchBreakdown, {}),
        timeline: safeJsonParse(a.timeline, []),
      })),
    });
  }

  // Vendor segment: applicants across this vendor's company jobs
  const companyId = req.user.companyProfile?.id;
  if (!companyId && !segments.admin) {
    return res.json({ segment: "VENDOR", applications: [] });
  }

  const { jobId } = req.query;
  const apps = await prisma.application.findMany({
    where: {
      ...(segments.vendor && companyId ? { job: { companyId } } : {}),
      ...(jobId && jobId !== "ALL" ? { jobId: String(jobId) } : {}),
    },
    include: {
      job: { include: { company: true } },
      interview: true,
      user: {
        include: {
          jobSeekerProfile: {
            include: { userSkills: { include: { skill: true } } },
          },
          resumes: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
    orderBy: [{ matchScore: "desc" }, { createdAt: "desc" }],
  });

  const formatted = apps.map((a, idx) => {
    const seeker = a.user.jobSeekerProfile;
    const latestResume = a.user.resumes?.[0] || null;
    const anon = a.anonymousMode;
    return {
      id: a.id,
      jobId: a.jobId,
      jobTitle: a.job.title,
      status: a.status,
      matchScore: a.matchScore,
      matchBreakdown: safeJsonParse(a.matchBreakdown, {}),
      coverLetter: a.coverLetter,
      anonymousMode: anon,
      rank: idx + 1,
      timeline: safeJsonParse(a.timeline, []),
      interview: a.interview,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      candidate: {
        id: a.user.id,
        displayName: anon
          ? `Candidate #${a.id.slice(-4).toUpperCase()}`
          : a.user.name,
        email: anon ? "Hidden (Anonymous Mode)" : a.user.email,
        location: seeker?.location || "Remote",
        headline: seeker?.headline || "Applicant",
        experienceYears: seeker?.experienceYears ?? 0,
        educationLevel: seeker?.educationLevel ?? "BACHELORS",
        skills: (seeker?.userSkills || []).map((us) => us.skill.name),
        certifications: safeJsonParse(seeker?.certifications, []),
        atsScore: seeker?.atsScore ?? latestResume?.atsScore ?? null,
        resumeId: latestResume?.id || a.resumeId || null,
        resumeFileName: anon
          ? latestResume
            ? "Anonymous_Candidate_CV"
            : null
          : latestResume?.fileName || null,
        resumeFileUrl: anon ? null : latestResume?.fileUrl || null,
        resumeText: latestResume?.extractedText || null,
        videoIntroUrl: seeker?.videoIntroUrl || null,
        videoIntroDuration: seeker?.videoIntroDuration || null,
        portfolioSlug: anon ? null : seeker?.portfolioSlug || null,
      },
    };
  });

  return res.json({ applications: formatted });
}

export async function getApplication(req, res) {
  const app = await prisma.application.findUnique({
    where: { id: req.params.id },
    include: {
      job: { include: { company: true } },
      interview: true,
      user: {
        include: {
          jobSeekerProfile: {
            include: { userSkills: { include: { skill: true } } },
          },
          resumes: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });

  if (!app) {
    return res.status(404).json({ error: "Application not found." });
  }

  const isApplicant = app.userId === req.user.id;
  const isHiringVendor = app.job.company.userId === req.user.id;
  if (!isApplicant && !isHiringVendor && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Access denied." });
  }

  // Auto-advance APPLIED -> UNDER_REVIEW when the hiring Vendor opens the application
  let timeline = safeJsonParse(app.timeline, []);
  let currentStatus = app.status;
  if (isHiringVendor && !isApplicant && app.status === "APPLIED") {
    currentStatus = "UNDER_REVIEW";
    timeline = [
      ...timeline,
      {
        status: "UNDER_REVIEW",
        note: `Profile viewed by ${req.user.name}.`,
        actor: req.user.name,
        timestamp: new Date().toISOString(),
      },
    ];
    await prisma.application.update({
      where: { id: app.id },
      data: {
        status: "UNDER_REVIEW",
        timeline: JSON.stringify(timeline),
      },
    });
  }

  return res.json({
    application: {
      ...app,
      status: currentStatus,
      matchBreakdown: safeJsonParse(app.matchBreakdown, {}),
      timeline,
    },
  });
}

export async function updateApplicationStatus(req, res) {
  const { id } = req.params;
  const newStatus = String(req.body.status || "").toUpperCase();
  const note = req.body.note ? String(req.body.note).trim() : "";

  if (!STATUS_LABELS[newStatus]) {
    return res.status(400).json({ error: "Invalid application status." });
  }

  const app = await prisma.application.findUnique({
    where: { id },
    include: { job: { include: { company: true } } },
  });

  if (
    !app ||
    (app.job.company.userId !== req.user.id && req.user.role !== "ADMIN")
  ) {
    return res.status(404).json({ error: "Application not found." });
  }

  const timeline = safeJsonParse(app.timeline, []);
  timeline.push({
    status: newStatus,
    note:
      note ||
      `Status updated to ${STATUS_LABELS[newStatus]} by ${app.job.company.name}.`,
    actor: req.user.name,
    timestamp: new Date().toISOString(),
  });

  const updated = await prisma.application.update({
    where: { id },
    data: {
      status: newStatus,
      timeline: JSON.stringify(timeline),
    },
  });

  await prisma.notification.create({
    data: {
      userId: app.userId,
      title: `Application Update: ${STATUS_LABELS[newStatus]}`,
      message: `Your application for ${app.job.title} at ${app.job.company.name} is now ${STATUS_LABELS[newStatus]}.`,
      type: "STATUS_UPDATE",
      link: "/seeker/applications",
    },
  });

  return res.json({
    application: { ...updated, timeline },
  });
}
