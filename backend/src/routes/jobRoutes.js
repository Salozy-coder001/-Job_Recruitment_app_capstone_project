import { Router } from "express";
import {
  createJob,
  deleteJob,
  getJob,
  listJobs,
  listSavedJobs,
  moderateJob,
  toggleSaveJob,
  updateJob,
} from "../controllers/jobController.js";
import { optionalAuth, requireAuth, requireRole, requireSegment } from "../middleware/auth.js";

const router = Router();

router.get("/saved/list", requireAuth, listSavedJobs);
router.get("/", optionalAuth, listJobs);
router.get("/:id", optionalAuth, getJob);
router.post("/", requireAuth, requireSegment("VENDOR"), createJob);
router.put("/:id", requireAuth, requireSegment("VENDOR", "ADMIN"), updateJob);
router.delete("/:id", requireAuth, requireSegment("VENDOR", "ADMIN"), deleteJob);
router.patch("/:id/moderate", requireAuth, requireRole("ADMIN"), moderateJob);
router.post("/:id/save", requireAuth, requireSegment("CUSTOMER"), toggleSaveJob);

export default router;
