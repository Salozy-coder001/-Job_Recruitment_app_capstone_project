import { Router } from "express";
import {
  getAdminAnalytics,
  getEmployerAnalytics,
} from "../controllers/analyticsController.js";
import { requireAuth, requireRole, requireSegment } from "../middleware/auth.js";

const router = Router();

router.get(
  "/employer",
  requireAuth,
  requireSegment("VENDOR"),
  getEmployerAnalytics
);
router.get("/admin", requireAuth, requireRole("ADMIN"), getAdminAnalytics);

export default router;
