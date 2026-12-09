import { Router } from "express";
import {
  listNotifications,
  markAllRead,
  sendNotification,
} from "../controllers/notificationController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listNotifications);
router.post("/send", requireAuth, requireRole("ADMIN"), sendNotification);
router.patch("/read-all", requireAuth, markAllRead);

export default router;
