import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import { analyzeResume, normalizeSkillList } from "../services/aiService.js";
import { safeJsonParse, slugify } from "../utils/helpers.js";

export async function analyzeAts(req, res) {
  try {
    const {
      resumeText = "",
      targetRole = "Full Stack Developer",
      saveToProfile = true,
    } = req.body;

    if (!String(resumeText).trim() || String(resumeText).trim().length < 20) {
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

    return res.json({ analysis });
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
