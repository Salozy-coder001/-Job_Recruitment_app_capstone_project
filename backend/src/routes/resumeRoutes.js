import { Router } from "express";
import {
  downloadPortfolioResume,
  downloadResume,
  getPublicPortfolio,
  getResume,
  uploadResumeFile,
  uploadVideoIntro,
} from "../controllers/resumeController.js";
import { requireAuth, requireSegment } from "../middleware/auth.js";
import { uploadResume, uploadVideo } from "../middleware/upload.js";

const router = Router();

router.post(
  "/upload",
  requireAuth,
  requireSegment("CUSTOMER"),
  uploadResume.single("file"),
  uploadResumeFile
);
router.post(
  "/video",
  requireAuth,
  requireSegment("CUSTOMER"),
  uploadVideo.single("video"),
  uploadVideoIntro
);
router.get("/portfolio/:slug", getPublicPortfolio);
router.get("/portfolio/:slug/download", downloadPortfolioResume);
router.get("/:id/download", requireAuth, downloadResume);
router.get("/:id", requireAuth, getResume);

export default router;
