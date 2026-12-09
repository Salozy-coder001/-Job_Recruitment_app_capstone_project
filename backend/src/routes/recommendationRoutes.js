import { Router } from "express";
import {
  evaluateMockInterview,
  getMockInterviewQuestions,
  getRecommendedJobs,
  getSkillRecommendations,
} from "../controllers/recommendationController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/jobs", requireAuth, getRecommendedJobs);
router.get("/skills", requireAuth, getSkillRecommendations);
router.post("/interview/questions", requireAuth, getMockInterviewQuestions);
router.post("/interview/evaluate", requireAuth, evaluateMockInterview);

export default router;
