import { Router } from "express";
import {
  cancelInterview,
  listInterviews,
  scheduleInterview,
  updateInterview,
} from "../controllers/interviewController.js";
import { requireAuth, requireSegment } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listInterviews);
router.post("/", requireAuth, requireSegment("VENDOR"), scheduleInterview);
router.put("/:id", requireAuth, requireSegment("VENDOR"), updateInterview);
router.delete("/:id", requireAuth, requireSegment("VENDOR"), cancelInterview);

export default router;
