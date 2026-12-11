import fs from "fs";
import path from "path";
import { prisma } from "../config/prisma.js";
import { getUploadsSubdir } from "../middleware/upload.js";
import {
  analyzeResume,
  extractTextFromBuffer,
  normalizeSkillList,
} from "../services/aiService.js";
import { safeJsonParse, slugify } from "../utils/helpers.js";

function sanitizeFileName(name, fallback = "Resume.txt") {
  const base = path.basename(String(name || fallback));
  const cleaned = base.replace(/["\r\n\\/:*?<>|]/g, "_").trim();
  return cleaned || fallback;
}

function removeFileIfExists(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup failure
  }
}

async function resolveResumeAccess(user, resume) {
  if (!user || !resume) return { allowed: false, anonymous: false };
  if (user.role === "ADMIN" || resume.userId === user.id) {
    return { allowed: true, anonymous: false };
  }
  if (user.role === "EMPLOYER" && user.companyProfile) {
    const application = await prisma.application.findFirst({
      where: {
        userId: resume.userId,
        job: { companyId: user.companyProfile.id },
      },
      select: { id: true, anonymousMode: true },
    });
    if (application) {
      return { allowed: true, anonymous: application.anonymousMode };
    }
  }
  return { allowed: false, anonymous: false };
}

function sendResumeResponse(res, resume, downloadName) {
  const safeName = sanitizeFileName(downloadName || resume.fileName);
  if (resume.fileUrl) {
    const uploadsRoot = path.resolve(getUploadsSubdir("resumes"));
    const absPath = path.resolve(uploadsRoot, path.basename(resume.fileUrl));
    if (absPath.startsWith(uploadsRoot) && fs.existsSync(absPath)) {
      return res.download(absPath, safeName);
    }
  }

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeName}"`
  );
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  return res.send(resume.extractedText || "Resume content unavailable.");
}

export async function uploadResumeFile(req, res) {
  try {
    const targetRole = String(req.body.targetRole || "Full Stack Developer");
    const allowFallback = String(req.body.allowFallback || "") === "true";
    let extractedText = "";
    let fileName = "Pasted_Resume.txt";
    let fileUrl = null;

    if (req.file) {
      fileName = sanitizeFileName(req.file.originalname, "Resume.pdf");
      fileUrl = `/uploads/resumes/${req.file.filename}`;
      const buffer = fs.readFileSync(req.file.path);
      const parsed = extractTextFromBuffer(buffer, fileName);
      if (parsed && parsed.length >= 20) {
        extractedText = parsed;
      } else if (allowFallback) {
        extractedText = `Uploaded Resume Document: ${fileName} (${Math.max(1, Math.round(buffer.length / 1024))} KB)`;
      } else {
        removeFileIfExists(req.file?.path);
        return res.status(400).json({
          error:
            "Could not extract readable text from this file (scanned image PDF or unsupported binary). Please upload a text-selectable PDF, .docx, or .txt/.md file, or paste your CV text below.",
        });
      }
    } else {
      extractedText = String(req.body.resumeText || "").trim();
    }

    if (!extractedText || extractedText.length < 20) {
      removeFileIfExists(req.file?.path);
      return res.status(400).json({
        error:
          "Please upload a readable CV file (.pdf, .docx, .txt, .md) or paste at least 20 characters of resume text.",
      });
    }

    const seeker = await prisma.jobSeekerProfile.findUnique({
      where: { userId: req.user.id },
      include: { userSkills: { include: { skill: true } } },
    });

    const existingSkills = (seeker?.userSkills || []).map((us) => us.skill.name);
    const analysis = analyzeResume(extractedText, targetRole, existingSkills);

    const resume = await prisma.$transaction(async (tx) => {
      await tx.resume.updateMany({
        where: { userId: req.user.id, isPrimary: true },
        data: { isPrimary: false },
      });

      const created = await tx.resume.create({
        data: {
          userId: req.user.id,
          fileName,
          fileUrl,
          extractedText,
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
          isPrimary: true,
        },
      });

      const portfolioSlug =
        seeker?.portfolioSlug ||
        `${slugify(req.user.name) || "talent"}-${req.user.id.slice(-4)}`;

      const profile = await tx.jobSeekerProfile.upsert({
        where: { userId: req.user.id },
        create: {
          userId: req.user.id,
          targetLevel: targetRole,
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
          portfolioSlug,
        },
        update: {
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
          targetLevel: targetRole,
        },
      });

      const merged = normalizeSkillList([
        ...existingSkills,
        ...analysis.extractedSkills,
      ]);
      for (const skillName of merged) {
        const skill = await tx.skill.upsert({
          where: { name: skillName },
          update: {},
          create: { name: skillName },
        });
        await tx.userSkill.upsert({
          where: {
            jobSeekerProfileId_skillId: {
              jobSeekerProfileId: profile.id,
              skillId: skill.id,
            },
          },
          update: {},
          create: { jobSeekerProfileId: profile.id, skillId: skill.id },
        });
      }

      return created;
    });

    return res.status(201).json({ resume, analysis });
  } catch (err) {
    removeFileIfExists(req.file?.path);
    console.error("Resume upload error:", err);
    return res.status(500).json({ error: "Failed to process resume." });
  }
}

export async function getResume(req, res) {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
    });
    if (!resume) {
      return res.status(404).json({ error: "Resume not found." });
    }

    const access = await resolveResumeAccess(req.user, resume);
    if (!access.allowed) {
      return res
        .status(403)
        .json({ error: "You do not have permission to view this resume." });
    }

    return res.json({
      resume: {
        ...resume,
        fileName: access.anonymous ? "Anonymous_Candidate_CV.txt" : resume.fileName,
        fileUrl: access.anonymous ? null : resume.fileUrl,
        atsAnalysis: safeJsonParse(resume.atsAnalysis, null),
      },
    });
  } catch (err) {
    console.error("Get resume error:", err);
    return res.status(500).json({ error: "Failed to fetch resume." });
  }
}

export async function downloadResume(req, res) {
  try {
    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
    });
    if (!resume) {
      return res.status(404).json({ error: "Resume not found." });
    }

    const access = await resolveResumeAccess(req.user, resume);
    if (!access.allowed) {
      return res
        .status(403)
        .json({ error: "You do not have permission to download this resume." });
    }

    const ext = path.extname(resume.fileName || "") || ".txt";
    const downloadName = access.anonymous
      ? `Anonymous_Candidate_CV${ext}`
      : resume.fileName;

    return sendResumeResponse(res, resume, downloadName);
  } catch (err) {
    console.error("Download resume error:", err);
    return res.status(500).json({ error: "Failed to download resume." });
  }
}

export async function uploadVideoIntro(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Video file is required." });
    }

    const parsedDuration = Number(req.body.duration);
    const duration = Number.isFinite(parsedDuration)
      ? Math.min(60, Math.max(1, Math.round(parsedDuration)))
      : 45;
    const videoIntroUrl = `/uploads/videos/${req.file.filename}`;

    const portfolioSlug = `${slugify(req.user.name) || "talent"}-${req.user.id.slice(-4)}`;

    await prisma.jobSeekerProfile.upsert({
      where: { userId: req.user.id },
      create: {
        userId: req.user.id,
        videoIntroUrl,
        videoIntroDuration: duration,
        portfolioSlug,
      },
      update: {
        videoIntroUrl,
        videoIntroDuration: duration,
      },
    });

    return res.json({ videoIntroUrl, duration });
  } catch (err) {
    removeFileIfExists(req.file?.path);
    console.error("Video upload error:", err);
    return res
      .status(500)
      .json({ error: "Failed to upload video introduction." });
  }
}

export async function getPublicPortfolio(req, res) {
  try {
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { portfolioSlug: req.params.slug },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        userSkills: { include: { skill: true } },
      },
    });

    if (!profile) {
      return res.status(404).json({ error: "Portfolio not found." });
    }

    const primaryResume = await prisma.resume.findFirst({
      where: { userId: profile.userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
      select: { id: true, fileName: true, atsScore: true },
    });

    return res.json({
      portfolio: {
        slug: profile.portfolioSlug,
        name: profile.user.name,
        avatarUrl: profile.user.avatarUrl,
        headline: profile.headline,
        location: profile.location,
        bio: profile.bio,
        experienceYears: profile.experienceYears,
        educationLevel: profile.educationLevel,
        educationDetails: profile.educationDetails,
        experienceDetails: safeJsonParse(profile.experienceDetails, []),
        projectsDetails: safeJsonParse(profile.projectsDetails, []),
        certifications: safeJsonParse(profile.certifications, []),
        skills: profile.userSkills.map((us) => us.skill.name),
        videoIntroUrl: profile.videoIntroUrl,
        atsScore: profile.atsScore,
        resume: primaryResume,
      },
    });
  } catch (err) {
    console.error("Public portfolio error:", err);
    return res.status(500).json({ error: "Failed to load portfolio." });
  }
}

export async function downloadPortfolioResume(req, res) {
  try {
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { portfolioSlug: req.params.slug },
      select: { userId: true },
    });
    if (!profile) {
      return res.status(404).json({ error: "Portfolio not found." });
    }

    const primaryResume = await prisma.resume.findFirst({
      where: { userId: profile.userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
    if (!primaryResume) {
      return res.status(404).json({ error: "No resume available." });
    }

    return sendResumeResponse(res, primaryResume, primaryResume.fileName);
  } catch (err) {
    console.error("Portfolio download error:", err);
    return res.status(500).json({ error: "Failed to download portfolio resume." });
  }
}
