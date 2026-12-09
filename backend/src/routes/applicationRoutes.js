import { Router } from "express";
import {
  applyForJob,
  getApplication,
  listApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { requireAuth, requireSegment } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, requireSegment("CUSTOMER"), applyForJob);
router.get("/", requireAuth, listApplications);
router.get("/:id", requireAuth, getApplication);
router.patch(
  "/:id/status",
  requireAuth,
  requireSegment("VENDOR", "ADMIN"),
  updateApplicationStatus
);

export default router;
