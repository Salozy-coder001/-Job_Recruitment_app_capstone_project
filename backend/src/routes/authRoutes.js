import { Router } from "express";
import {
  forgotPassword,
  login,
  me,
  register,
  resetPassword,
  verifyEmail,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-email", requireAuth, verifyEmail);
router.get("/me", requireAuth, me);

export default router;
