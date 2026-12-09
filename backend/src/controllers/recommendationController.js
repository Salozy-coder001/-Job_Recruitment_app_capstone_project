import { prisma } from "../config/prisma.js";
import {
  calculateCandidateMatch,
  evaluateInterviewAnswer,
  generateCareerRoadmap,
  getInterviewQuestions,
} from "../services/aiService.js";
import { safeJsonParse } from "../utils/helpers.js";

export async function getRecommendedJobs(req, res) {
  const seeker = req.user.jobSeekerProfile;
  const candidateInput = {
    skills: (seeker?.userSkills || []).map((us) => us.skill.name),
    experienceYears: seeker?.experienceYears ?? 1,
    educationLevel: seeker?.educationLevel ?? "BACHELORS",
    certifications: safeJsonParse(seeker?.certifications, []),
  };

  const jobs = await prisma.job.findMany({
    where: {
      status: "OPEN",
      moderationStatus: "APPROVED",
      // Exclude a vendor's own company listings when recommending as a customer
      ...(req.user.companyProfile
        ? { companyId: { not: req.user.companyProfile.id } }
        : {}),
    },
    include: {
      company: true,
      jobSkills: { include: { skill: true } },
    },
  });

  const recommended = jobs
    .map((job) => {
      const reqSkills = job.jobSkills
        .filter((js) => js.required)
        .map((js) => js.skill.name);
      const prefSkills = job.jobSkills
        .filter((js) => !js.required)
        .map((js) => js.skill.name);
      const { matchScore, breakdown } = calculateCandidateMatch(candidateInput, {
        requiredSkills: reqSkills,
        preferredSkills: prefSkills,
        minExperienceYears: job.minExperienceYears,
        educationRequired: job.educationRequired,
      });

      return {
        id: job.id,
        title: job.title,
        companyName: job.company.name,
        companyVerified: job.company.verificationStatus === "VERIFIED",
        location: job.location,
        workMode: job.workMode,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        requiredSkills: reqSkills,
        matchScore,
        matchBreakdown: breakdown,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  return res.json({ recommendations: recommended });
}

export async function getSkillRecommendations(req, res) {
  const seeker = req.user.jobSeekerProfile;
  const currentLevel =
    req.query.currentLevel || seeker?.currentLevel || "Junior Developer";
  const targetLevel =
    req.query.targetLevel || seeker?.targetLevel || "Full Stack Developer";
  const userSkills = (seeker?.userSkills || []).map((us) => us.skill.name);

  const roadmap = generateCareerRoadmap(currentLevel, targetLevel, userSkills);
  return res.json({ roadmap });
}

export async function getMockInterviewQuestions(req, res) {
  const role = String(req.body.role || "Full Stack Developer");
  const questions = getInterviewQuestions(role);
  return res.json({ role, questions });
}

export async function evaluateMockInterview(req, res) {
  const { role = "Full Stack Developer", questionId, answer } = req.body;
  if (!answer || String(answer).trim().length < 5) {
    return res
      .status(400)
      .json({ error: "Please enter an interview response to evaluate." });
  }
  const feedback = evaluateInterviewAnswer(role, questionId, answer);
  return res.json({ feedback });
}
