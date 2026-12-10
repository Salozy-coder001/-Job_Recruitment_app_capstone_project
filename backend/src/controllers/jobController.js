import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import {
  calculateCandidateMatch,
  normalizeSkillList,
} from "../services/aiService.js";
import { ensureDatabaseSeeded } from "../services/seedService.js";
import { safeJsonParse } from "../utils/helpers.js";

function formatJob(job, candidateInput, savedIds, appliedIds, currentUser) {
  const requiredSkills = job.jobSkills
    .filter((js) => js.required)
    .map((js) => js.skill.name);
  const preferredSkills = job.jobSkills
    .filter((js) => !js.required)
    .map((js) => js.skill.name);

  let matchScore = null;
  let matchBreakdown = null;

  const isOwnVendorJob = Boolean(
    currentUser &&
      (job.company?.userId === currentUser.id ||
        (currentUser.companyProfile && job.companyId === currentUser.companyProfile.id))
  );

  if (candidateInput && !isOwnVendorJob) {
    const res = calculateCandidateMatch(candidateInput, {
      requiredSkills,
      preferredSkills,
      minExperienceYears: job.minExperienceYears,
      educationRequired: job.educationRequired,
    });
    matchScore = res.matchScore;
    matchBreakdown = res.breakdown;
  }

  return {
    id: job.id,
    title: job.title,
    industry: job.industry,
    location: job.location,
    workMode: job.workMode,
    jobType: job.jobType,
    experienceLevel: job.experienceLevel,
    minExperienceYears: job.minExperienceYears,
    educationRequired: job.educationRequired,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    currency: job.currency,
    description: job.description,
    requirements: safeJsonParse(job.requirements, []),
    benefits: safeJsonParse(job.benefits, []),
    status: job.status,
    moderationStatus: job.moderationStatus,
    createdAt: job.createdAt,
    requiredSkills,
    preferredSkills,
    company: {
      id: job.company.id,
      name: job.company.name,
      industry: job.company.industry,
      logoUrl: job.company.logoUrl,
      verificationStatus: job.company.verificationStatus,
    },
    applicantCount: job._count?.applications ?? 0,
    isSaved: savedIds.has(job.id),
    alreadyApplied: appliedIds.has(job.id),
    isOwnVendorJob,
    matchScore,
    matchBreakdown,
  };
}

export async function listJobs(req, res) {
  await ensureDatabaseSeeded();
  const {
    q = "",
    location = "",
    experienceLevel = "ALL",
    jobType = "ALL",
    workMode = "ALL",
    industry = "ALL",
    salaryMin = "",
    sort = "recommended",
    mine = "false",
    includeAll = "false",
    otherVendorsOnly = "false",
  } = req.query;

  const userSegments = getUserSegments(req.user);
  const isEmployerMine = mine === "true" && userSegments.vendor;
  const isAdminAll = includeAll === "true" && userSegments.admin;

  const where = {
    ...(!isEmployerMine && !isAdminAll
      ? { status: "OPEN", moderationStatus: "APPROVED" }
      : {}),
    ...(isEmployerMine && req.user?.companyProfile
      ? { companyId: req.user.companyProfile.id }
      : {}),
    ...(!isEmployerMine &&
    otherVendorsOnly === "true" &&
    req.user?.companyProfile
      ? { companyId: { not: req.user.companyProfile.id } }
      : {}),
    ...(experienceLevel !== "ALL"
      ? { experienceLevel: String(experienceLevel) }
      : {}),
    ...(jobType !== "ALL" ? { jobType: String(jobType) } : {}),
    ...(workMode !== "ALL" ? { workMode: String(workMode) } : {}),
    ...(salaryMin ? { salaryMax: { gte: Number(salaryMin) } } : {}),
  };

  const jobs = await prisma.job.findMany({
    where,
    include: {
      company: true,
      jobSkills: { include: { skill: true } },
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  let candidateInput = null;
  let savedIds = new Set();
  let appliedIds = new Set();

  if (req.user && userSegments.customer) {
    const profile = req.user.jobSeekerProfile;
    if (profile) {
      candidateInput = {
        skills: (profile.userSkills || []).map((us) => us.skill.name),
        experienceYears: profile.experienceYears,
        educationLevel: profile.educationLevel,
        certifications: safeJsonParse(profile.certifications, []),
      };
    }
    const [saves, apps] = await Promise.all([
      prisma.savedJob.findMany({
        where: { userId: req.user.id },
        select: { jobId: true },
      }),
      prisma.application.findMany({
        where: { userId: req.user.id },
        select: { jobId: true },
      }),
    ]);
    savedIds = new Set(saves.map((s) => s.jobId));
    appliedIds = new Set(apps.map((a) => a.jobId));
  }

  const searchLower = String(q).trim().toLowerCase();
  const locLower = String(location).trim().toLowerCase();
  const industryLower =
    industry && industry !== "ALL" ? String(industry).trim().toLowerCase() : "";

  let formatted = jobs
    .map((j) => formatJob(j, candidateInput, savedIds, appliedIds, req.user))
    .filter((j) => {
      if (
        searchLower &&
        !j.title.toLowerCase().includes(searchLower) &&
        !j.company.name.toLowerCase().includes(searchLower) &&
        !j.requiredSkills.some((s) => s.toLowerCase().includes(searchLower))
      ) {
        return false;
      }
      if (locLower && !j.location.toLowerCase().includes(locLower)) {
        return false;
      }
      if (
        industryLower &&
        !String(j.industry || "").toLowerCase().includes(industryLower) &&
        !String(j.company?.industry || "").toLowerCase().includes(industryLower)
      ) {
        return false;
      }
      return true;
    });

  if (sort === "salary") {
    formatted.sort((a, b) => (b.salaryMax || 0) - (a.salaryMax || 0));
  } else if (sort === "recommended" && candidateInput) {
    formatted.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }

  return res.json({ jobs: formatted });
}

export async function getJob(req, res) {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: {
      company: {
        include: {
          reviews: {
            include: { user: { select: { name: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
      jobSkills: { include: { skill: true } },
      _count: { select: { applications: true } },
    },
  });

  if (!job) {
    return res.status(404).json({ error: "Job not found." });
  }

  let candidateInput = null;
  let savedIds = new Set();
  let appliedIds = new Set();

  const userSegments = getUserSegments(req.user);
  if (req.user && userSegments.customer) {
    const profile = req.user.jobSeekerProfile;
    if (profile) {
      candidateInput = {
        skills: (profile.userSkills || []).map((us) => us.skill.name),
        experienceYears: profile.experienceYears,
        educationLevel: profile.educationLevel,
        certifications: safeJsonParse(profile.certifications, []),
      };
    }
    const [save, app] = await Promise.all([
      prisma.savedJob.findUnique({
        where: { userId_jobId: { userId: req.user.id, jobId: job.id } },
      }),
      prisma.application.findUnique({
        where: { jobId_userId: { jobId: job.id, userId: req.user.id } },
      }),
    ]);
    if (save) savedIds.add(job.id);
    if (app) appliedIds.add(job.id);
  }

  const formatted = formatJob(job, candidateInput, savedIds, appliedIds, req.user);
  formatted.companyReviews = job.company.reviews;
  return res.json({ job: formatted });
}

export async function createJob(req, res) {
  try {
    if (!req.user.companyProfile) {
      return res
        .status(400)
        .json({ error: "Please create your company profile first." });
    }
    const body = req.body;
    if (!body.title || !body.description) {
      return res
        .status(400)
        .json({ error: "Job title and description are required." });
    }

    const reqSkills = normalizeSkillList(
      Array.isArray(body.requiredSkills)
        ? body.requiredSkills
        : String(body.requiredSkills || "").split(",")
    );
    const prefSkills = normalizeSkillList(
      Array.isArray(body.preferredSkills)
        ? body.preferredSkills
        : String(body.preferredSkills || "").split(",")
    );

    const skillLinks = [];
    for (const s of reqSkills) {
      const skill = await prisma.skill.upsert({
        where: { name: s },
        update: {},
        create: { name: s },
      });
      skillLinks.push({ skillId: skill.id, required: true });
    }
    for (const s of prefSkills) {
      if (reqSkills.some((r) => r.toLowerCase() === s.toLowerCase())) continue;
      const skill = await prisma.skill.upsert({
        where: { name: s },
        update: {},
        create: { name: s },
      });
      skillLinks.push({ skillId: skill.id, required: false });
    }

    const job = await prisma.job.create({
      data: {
        companyId: req.user.companyProfile.id,
        title: String(body.title).trim(),
        industry: String(
          body.industry || req.user.companyProfile.industry || "Technology"
        ).trim(),
        location: String(body.location || "Remote").trim(),
        workMode: String(body.workMode || "HYBRID"),
        jobType: String(body.jobType || "FULL_TIME"),
        experienceLevel: String(body.experienceLevel || "MID"),
        minExperienceYears: Math.max(0, Number(body.minExperienceYears || 1)),
        educationRequired: String(body.educationRequired || "BACHELORS"),
        salaryMin: body.salaryMin ? Number(body.salaryMin) : null,
        salaryMax: body.salaryMax ? Number(body.salaryMax) : null,
        description: String(body.description).trim(),
        requirements: JSON.stringify(
          Array.isArray(body.requirements)
            ? body.requirements
            : String(body.requirements || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean)
        ),
        benefits: JSON.stringify(
          Array.isArray(body.benefits)
            ? body.benefits
            : String(body.benefits || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean)
        ),
        status: "OPEN",
        moderationStatus: "APPROVED",
        jobSkills: { create: skillLinks },
      },
      include: { company: true, jobSkills: { include: { skill: true } } },
    });

    return res.status(201).json({ job });
  } catch (err) {
    console.error("Create job error:", err);
    return res.status(500).json({ error: "Failed to create job." });
  }
}

export async function updateJob(req, res) {
  const { id } = req.params;
  const existing = await prisma.job.findUnique({
    where: { id },
    include: { company: true },
  });

  if (
    !existing ||
    (existing.company.userId !== req.user.id && req.user.role !== "ADMIN")
  ) {
    return res.status(404).json({ error: "Job not found." });
  }

  const body = req.body;
  const updated = await prisma.job.update({
    where: { id },
    data: {
      ...(body.title && { title: String(body.title).trim() }),
      ...(body.location && { location: String(body.location).trim() }),
      ...(body.workMode && { workMode: String(body.workMode) }),
      ...(body.jobType && { jobType: String(body.jobType) }),
      ...(body.experienceLevel && {
        experienceLevel: String(body.experienceLevel),
      }),
      ...(body.description && { description: String(body.description).trim() }),
      ...(body.status && { status: String(body.status) }),
      ...(body.salaryMin !== undefined && {
        salaryMin: body.salaryMin ? Number(body.salaryMin) : null,
      }),
      ...(body.salaryMax !== undefined && {
        salaryMax: body.salaryMax ? Number(body.salaryMax) : null,
      }),
    },
  });

  return res.json({ job: updated });
}

export async function deleteJob(req, res) {
  const { id } = req.params;
  const existing = await prisma.job.findUnique({
    where: { id },
    include: { company: true },
  });
  if (
    !existing ||
    (existing.company.userId !== req.user.id && req.user.role !== "ADMIN")
  ) {
    return res.status(404).json({ error: "Job not found." });
  }
  await prisma.job.delete({ where: { id } });
  return res.json({ ok: true });
}

export async function moderateJob(req, res) {
  const { id } = req.params;
  const moderationStatus = ["APPROVED", "REMOVED", "PENDING"].includes(
    req.body.moderationStatus
  )
    ? req.body.moderationStatus
    : "APPROVED";

  const job = await prisma.job.update({
    where: { id },
    data: {
      moderationStatus,
      ...(moderationStatus === "REMOVED" ? { status: "CLOSED" } : {}),
    },
  });
  return res.json({ job });
}

export async function toggleSaveJob(req, res) {
  const jobId = req.params.id;
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });
  if (!job) {
    return res.status(404).json({ error: "Job not found." });
  }
  if (
    job.company.userId === req.user.id ||
    (req.user.companyProfile && job.companyId === req.user.companyProfile.id)
  ) {
    return res.status(403).json({
      error: "Vendors cannot save their own listings as a customer.",
    });
  }
  const existing = await prisma.savedJob.findUnique({
    where: { userId_jobId: { userId: req.user.id, jobId } },
  });
  if (existing) {
    await prisma.savedJob.delete({ where: { id: existing.id } });
    return res.json({ saved: false });
  }
  await prisma.savedJob.create({
    data: { userId: req.user.id, jobId },
  });
  return res.json({ saved: true });
}

export async function listSavedJobs(req, res) {
  const saves = await prisma.savedJob.findMany({
    where: {
      userId: req.user.id,
      job: { moderationStatus: { not: "REMOVED" } },
    },
    include: {
      job: {
        include: {
          company: true,
          jobSkills: { include: { skill: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ savedJobs: saves });
}
