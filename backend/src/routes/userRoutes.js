import { Router } from "express";
import {
  changePassword,
  enableVendorSegment,
  getProfile,
  listUsers,
  switchSegment,
  updateProfile,
  updateUserStatus,
} from "../controllers/userController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { uploadLogo } from "../middleware/upload.js";

const router = Router();

router.get("/profile", requireAuth, getProfile);
router.put("/profile", requireAuth, uploadLogo.single("avatar"), updateProfile);
router.put("/change-password", requireAuth, changePassword);
router.patch("/segment", requireAuth, switchSegment);
router.post("/vendor/enable", requireAuth, enableVendorSegment);
router.get("/", requireAuth, requireRole("ADMIN"), listUsers);
router.patch("/:id/status", requireAuth, requireRole("ADMIN"), updateUserStatus);

export default router;
