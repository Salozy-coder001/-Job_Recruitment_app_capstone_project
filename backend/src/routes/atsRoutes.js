import { Router } from "express";
import {
  analyzeAts,
  rankCandidatesForJob,
} from "../controllers/atsController.js";
import { optionalAuth, requireAuth, requireSegment } from "../middleware/auth.js";

const router = Router();

router.post("/analyze", optionalAuth, analyzeAts);
router.get(
  "/rank/:jobId",
  requireAuth,
  requireSegment("VENDOR", "ADMIN"),
  rankCandidatesForJob
);

export default router;
