import fs from "fs";
import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import {
  analyzeResume,
  extractTextFromBuffer,
  normalizeSkillList,
} from "../services/aiService.js";
import { safeJsonParse, slugify } from "../utils/helpers.js";

export async function analyzeAts(req, res) {
  try {
    const targetRole = String(req.body.targetRole || "Full Stack Developer");
    const saveToProfile = req.body.saveToProfile !== false;
    let resumeText = String(req.body.resumeText || "").trim();

    if (req.file) {
      const buffer = fs.readFileSync(req.file.path);
      const parsed = extractTextFromBuffer(buffer, req.file.originalname);
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // ignore cleanup error
      }
      if (!parsed || parsed.length < 20) {
        return res.status(400).json({
          error:
            "Could not extract readable text from this file (scanned image PDF or unsupported binary). Please upload a text-selectable PDF, .docx, or .txt/.md file, or paste your CV text below.",
        });
      }
      resumeText = parsed;
    }

    if (!resumeText || resumeText.length < 20) {
      return res.status(400).json({
        error: "Please provide at least 20 characters of resume text.",
      });
    }

    let existingSkills = [];
    if (req.user?.jobSeekerProfile) {
      existingSkills = (req.user.jobSeekerProfile.userSkills || []).map(
        (us) => us.skill.name
      );
    }

    const analysis = analyzeResume(resumeText, targetRole, existingSkills);

    if (req.user && getUserSegments(req.user).customer && saveToProfile) {
      const portfolioSlug =
        req.user.jobSeekerProfile?.portfolioSlug ||
        `${slugify(req.user.name) || "talent"}-${req.user.id.slice(-4)}`;
      const profile = await prisma.jobSeekerProfile.upsert({
        where: { userId: req.user.id },
        create: {
          userId: req.user.id,
          targetLevel: targetRole,
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
          portfolioSlug,
        },
        update: {
          targetLevel: targetRole,
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
        },
      });

      await prisma.resume.create({
        data: {
          userId: req.user.id,
          fileName: "ATS_Analyzed_CV.txt",
          extractedText: String(resumeText).trim(),
          atsScore: analysis.score,
          atsAnalysis: JSON.stringify(analysis),
          isPrimary: true,
        },
      });

      const merged = normalizeSkillList([
        ...existingSkills,
        ...analysis.extractedSkills,
      ]);
      for (const skillName of merged) {
        const skill = await prisma.skill.upsert({
          where: { name: skillName },
          update: {},
          create: { name: skillName },
        });
        await prisma.userSkill.upsert({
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
    }

    return res.json({ analysis, extractedText: resumeText });
  } catch (err) {
    console.error("ATS analyze error:", err);
    return res.status(500).json({ error: "Failed to analyze resume." });
  }
}

export async function rankCandidatesForJob(req, res) {
  const { jobId } = req.params;
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: true },
  });

  if (
    !job ||
    (job.company.userId !== req.user.id && req.user.role !== "ADMIN")
  ) {
    return res.status(404).json({ error: "Job not found." });
  }

  const apps = await prisma.application.findMany({
    where: { jobId },
    include: {
      user: {
        include: {
          jobSeekerProfile: {
            include: { userSkills: { include: { skill: true } } },
          },
        },
      },
    },
    orderBy: [{ matchScore: "desc" }, { createdAt: "asc" }],
  });

  const ranked = apps.map((a, index) => ({
    rank: index + 1,
    applicationId: a.id,
    candidateName: a.anonymousMode
      ? `Candidate #${a.id.slice(-4).toUpperCase()}`
      : a.user.name,
    matchScore: a.matchScore,
    atsScore: a.user.jobSeekerProfile?.atsScore ?? null,
    status: a.status,
    matchBreakdown: safeJsonParse(a.matchBreakdown, {}),
    skills: (a.user.jobSeekerProfile?.userSkills || []).map(
      (us) => us.skill.name
    ),
  }));

  return res.json({ jobTitle: job.title, rankedCandidates: ranked });
}
