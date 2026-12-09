import { Router } from "express";
import {
  addCompanyReview,
  createCompany,
  getCompany,
  listCompanies,
  updateCompany,
  verifyCompany,
} from "../controllers/companyController.js";
import { optionalAuth, requireAuth, requireRole, requireSegment } from "../middleware/auth.js";
import { uploadLogo } from "../middleware/upload.js";

const router = Router();

router.get("/", optionalAuth, listCompanies);
router.get("/:id", optionalAuth, getCompany);
router.post(
  "/",
  requireAuth,
  uploadLogo.single("logo"),
  createCompany
);
router.put(
  "/:id",
  requireAuth,
  requireSegment("VENDOR", "ADMIN"),
  uploadLogo.single("logo"),
  updateCompany
);
router.patch("/:id/verify", requireAuth, requireRole("ADMIN"), verifyCompany);
router.post("/:id/reviews", requireAuth, requireSegment("CUSTOMER"), addCompanyReview);

export default router;
