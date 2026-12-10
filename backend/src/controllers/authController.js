import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "../config/prisma.js";
import { getUserSegments, signToken } from "../middleware/auth.js";
import { ensureDatabaseSeeded } from "../services/seedService.js";
import { safeJsonParse, slugify } from "../utils/helpers.js";

export function formatUserResponse(user) {
  const seeker = user.jobSeekerProfile
    ? {
        ...user.jobSeekerProfile,
        skills: (user.jobSeekerProfile.userSkills || []).map(
          (us) => us.skill.name
        ),
        certifications: safeJsonParse(user.jobSeekerProfile.certifications, []),
        experienceDetails: safeJsonParse(
          user.jobSeekerProfile.experienceDetails,
          []
        ),
        projectsDetails: safeJsonParse(
          user.jobSeekerProfile.projectsDetails,
          []
        ),
        atsAnalysis: safeJsonParse(user.jobSeekerProfile.atsAnalysis, null),
      }
    : null;

  const segments = getUserSegments(user);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    segments: {
      customer: segments.customer,
      vendor: segments.vendor,
      admin: segments.admin,
    },
    activeSegment: segments.activeSegment,
    status: user.status,
    emailVerified: user.emailVerified,
    avatarUrl: user.avatarUrl,
    companyProfile: user.companyProfile || null,
    jobSeekerProfile: seeker,
  };
}

export async function register(req, res) {
  try {
    await ensureDatabaseSeeded();
    const {
      name,
      email,
      password,
      role = "JOB_SEEKER",
      companyName,
      industry,
      website,
    } = req.body;

    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();
    const normalizedRole =
      role === "EMPLOYER" ? "EMPLOYER" : "JOB_SEEKER";

    if (!cleanName || !cleanEmail || !password || String(password).length < 6) {
      return res.status(400).json({
        error: "Name, valid email, and password (6+ characters) are required.",
      });
    }

    if (normalizedRole === "EMPLOYER" && !String(companyName || "").trim()) {
      return res
        .status(400)
        .json({ error: "Company name is required for employer accounts." });
    }

    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const portfolioSlug = `${slugify(cleanName) || "talent"}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: normalizedRole,
        isCustomer: true,
        isVendor: normalizedRole === "EMPLOYER",
        activeSegment: normalizedRole === "EMPLOYER" ? "VENDOR" : "CUSTOMER",
        emailVerified: true,
        ...(normalizedRole === "EMPLOYER"
          ? {
              companyProfile: {
                create: {
                  name: String(companyName).trim(),
                  industry: String(industry || "Technology").trim(),
                  website: website ? String(website).trim() : null,
                  verificationStatus: "PENDING",
                },
              },
              // Vendors also get a customer profile so they can act as a customer to other vendors
              jobSeekerProfile: {
                create: {
                  headline: `${String(companyName).trim()} · Candidate Profile`,
                  currentLevel: "Mid-Level Professional",
                  targetLevel: "Senior Specialist",
                  portfolioSlug,
                },
              },
            }
          : {
              jobSeekerProfile: {
                create: {
                  headline: "Software & Tech Professional",
                  currentLevel: "Junior Developer",
                  targetLevel: "Full Stack Developer",
                  portfolioSlug,
                },
              },
            }),
      },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: { userSkills: { include: { skill: true } } },
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to TalentBridge!",
        message:
          normalizedRole === "EMPLOYER"
            ? "Your company profile is created. Post your first job to start ranking applicants."
            : "Upload your resume to get your instant AI ATS score and personalized job matches.",
        type: "SYSTEM",
        link:
          normalizedRole === "EMPLOYER"
            ? "/employer/dashboard"
            : "/seeker/resume",
      },
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Registration failed." });
  }
}

export async function login(req, res) {
  try {
    await ensureDatabaseSeeded();
    const { email, password, portal } = req.body;
    const cleanEmail = String(email || "").trim().toLowerCase();
    const requestedPortal = String(portal || "").trim().toUpperCase();

    if (!cleanEmail || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    let user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: { userSkills: { include: { skill: true } } },
        },
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (user.status === "SUSPENDED") {
      return res.status(403).json({
        error: "Your account has been suspended by an administrator.",
      });
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const segments = getUserSegments(user);
    let targetSegment = null;

    if (requestedPortal === "ADMIN") {
      if (!segments.admin) {
        return res.status(403).json({
          error: "Access denied. This link is restricted to Admin accounts.",
        });
      }
      targetSegment = "ADMIN";
    } else if (requestedPortal === "EMPLOYER" || requestedPortal === "VENDOR") {
      if (!segments.vendor) {
        return res.status(403).json({
          error:
            "Access denied. This portal is for Employer accounts. Use the Job Seeker portal or activate Employer mode.",
        });
      }
      targetSegment = "VENDOR";
    } else if (requestedPortal === "SEEKER" || requestedPortal === "CUSTOMER") {
      if (!segments.customer) {
        return res.status(403).json({
          error:
            "This account does not use the Job Seeker portal. Please sign in via your dedicated Employer or Admin link.",
        });
      }
      targetSegment = "CUSTOMER";
    } else if (segments.admin && user.activeSegment === "VENDOR" && segments.vendor) {
      // Keep current segment or default Admin sign-in safely
      targetSegment = "VENDOR";
    }

    if (targetSegment && user.activeSegment !== targetSegment) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { activeSegment: targetSegment },
        include: {
          companyProfile: true,
          jobSeekerProfile: {
            include: { userSkills: { include: { skill: true } } },
          },
        },
      });
    }

    const token = signToken(user);
    return res.json({ token, user: formatUserResponse(user) });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Login failed." });
  }
}

export async function forgotPassword(req, res) {
  try {
    const cleanEmail = String(req.body.email || "").trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user) {
      return res.json({
        message:
          "If an account exists for that email, a reset token has been generated.",
      });
    }

    const resetToken = crypto.randomBytes(16).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry: new Date(Date.now() + 3600 * 1000),
      },
    });

    return res.json({
      message: "Password reset token generated.",
      demoResetToken: resetToken,
    });
  } catch {
    return res.status(500).json({ error: "Failed to initiate password reset." });
  }
}

export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        error: "Valid reset token and new password (6+ chars) are required.",
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: String(token),
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      return res
        .status(400)
        .json({ error: "Reset token is invalid or expired." });
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpiry: null },
    });

    return res.json({ message: "Password has been reset successfully." });
  } catch {
    return res.status(500).json({ error: "Password reset failed." });
  }
}

export async function verifyEmail(req, res) {
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { emailVerified: true },
  });
  return res.json({ emailVerified: user.emailVerified });
}

export async function me(req, res) {
  const unreadNotifications = await prisma.notification.count({
    where: { userId: req.user.id, read: false },
  });
  return res.json({
    user: {
      ...formatUserResponse(req.user),
      unreadNotifications,
    },
  });
}
