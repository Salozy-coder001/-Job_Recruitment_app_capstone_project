import fs from "fs";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { getUserSegments } from "../middleware/auth.js";
import { normalizeSkillList } from "../services/aiService.js";
import { slugify } from "../utils/helpers.js";
import { formatUserResponse } from "./authController.js";

export async function getProfile(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      companyProfile: true,
      jobSeekerProfile: {
        include: { userSkills: { include: { skill: true } } },
      },
      resumes: { orderBy: { createdAt: "desc" } },
    },
  });
  return res.json({
    user: formatUserResponse(user),
    resumes: user.resumes,
  });
}

export async function updateProfile(req, res) {
  try {
    const body = req.body;
    let nextAvatarUrl = undefined;

    if (req.file) {
      const buf = fs.readFileSync(req.file.path);
      if (buf.length <= 400 * 1024) {
        const mime = req.file.mimetype || "image/jpeg";
        nextAvatarUrl = `data:${mime};base64,${buf.toString("base64")}`;
        try {
          fs.unlinkSync(req.file.path);
        } catch {
          // ignore cleanup failure
        }
      } else {
        nextAvatarUrl = `/uploads/logos/${req.file.filename}`;
      }
    } else if (body.avatarUrl === null || body.avatarUrl === "") {
      nextAvatarUrl = null;
    } else if (
      typeof body.avatarUrl === "string" &&
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(
        body.avatarUrl
      ) &&
      body.avatarUrl.length <= 550000
    ) {
      nextAvatarUrl = body.avatarUrl;
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(body.name !== undefined && { name: String(body.name).trim() }),
        ...(nextAvatarUrl !== undefined && { avatarUrl: nextAvatarUrl }),
      },
    });

    const segments = getUserSegments(req.user);
    if (segments.customer) {
      const portfolioSlug =
        req.user.jobSeekerProfile?.portfolioSlug ||
        `${slugify(body.name || req.user.name) || "talent"}-${req.user.id.slice(-4)}`;
      const profile = await prisma.jobSeekerProfile.upsert({
        where: { userId: req.user.id },
        create: {
          userId: req.user.id,
          headline: body.headline || "Software Developer",
          currentLevel: body.currentLevel || "Junior Developer",
          targetLevel: body.targetLevel || "Full Stack Developer",
          location: body.location || "Remote",
          bio: body.bio || null,
          experienceYears: Number(body.experienceYears || 0),
          educationLevel: body.educationLevel || "BACHELORS",
          educationDetails: body.educationDetails || null,
          portfolioSlug,
        },
        update: {
          ...(body.headline !== undefined && {
            headline: String(body.headline).trim(),
          }),
          ...(body.currentLevel !== undefined && {
            currentLevel: String(body.currentLevel).trim(),
          }),
          ...(body.targetLevel !== undefined && {
            targetLevel: String(body.targetLevel).trim(),
          }),
          ...(body.location !== undefined && {
            location: String(body.location).trim(),
          }),
          ...(body.bio !== undefined && { bio: String(body.bio).trim() }),
          ...(body.experienceYears !== undefined && {
            experienceYears: Math.max(0, Number(body.experienceYears) || 0),
          }),
          ...(body.educationLevel !== undefined && {
            educationLevel: String(body.educationLevel),
          }),
          ...(body.educationDetails !== undefined && {
            educationDetails: String(body.educationDetails).trim(),
          }),
          ...(body.experienceDetails !== undefined && {
            experienceDetails: JSON.stringify(body.experienceDetails),
          }),
          ...(body.projectsDetails !== undefined && {
            projectsDetails: JSON.stringify(body.projectsDetails),
          }),
          ...(body.certifications !== undefined && {
            certifications: JSON.stringify(
              Array.isArray(body.certifications) ? body.certifications : []
            ),
          }),
        },
      });

      if (Array.isArray(body.skills)) {
        const normalized = normalizeSkillList(body.skills);
        await prisma.userSkill.deleteMany({
          where: { jobSeekerProfileId: profile.id },
        });
        for (const skillName of normalized) {
          const skill = await prisma.skill.upsert({
            where: { name: skillName },
            update: {},
            create: { name: skillName },
          });
          await prisma.userSkill.create({
            data: {
              jobSeekerProfileId: profile.id,
              skillId: skill.id,
            },
          });
        }
      }
    }

    const updated = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: { userSkills: { include: { skill: true } } },
        },
      },
    });
    return res.json({ user: formatUserResponse(updated) });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ error: "Failed to update profile." });
  }
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({
      error: "Current password and new password (6+ chars) are required.",
    });
  }

  const valid = await bcrypt.compare(
    String(currentPassword),
    req.user.passwordHash
  );
  if (!valid) {
    return res.status(400).json({ error: "Current password is incorrect." });
  }

  const passwordHash = await bcrypt.hash(String(newPassword), 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash },
  });

  return res.json({ message: "Password updated successfully." });
}

export async function listUsers(req, res) {
  const { role } = req.query;
  const users = await prisma.user.findMany({
    where: role && role !== "ALL" ? { role: String(role) } : {},
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isCustomer: true,
      isVendor: true,
      activeSegment: true,
      status: true,
      emailVerified: true,
      createdAt: true,
      companyProfile: {
        select: { id: true, name: true, verificationStatus: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ users });
}

export async function switchSegment(req, res) {
  try {
    const requested = String(req.body.segment || "").toUpperCase();
    const segments = getUserSegments(req.user);

    if (!["CUSTOMER", "VENDOR", "ADMIN"].includes(requested)) {
      return res
        .status(400)
        .json({ error: "Segment must be CUSTOMER, VENDOR, or ADMIN." });
    }
    if (requested === "ADMIN" && !segments.admin) {
      return res
        .status(403)
        .json({ error: "Admin segment is restricted to Admin accounts." });
    }
    if (requested === "CUSTOMER" && !segments.customer) {
      return res
        .status(403)
        .json({ error: "Customer segment is not enabled for this account." });
    }
    if (requested === "VENDOR" && !segments.vendor) {
      return res.status(403).json({
        error: "Enable a Vendor company profile first to access the Vendor segment.",
      });
    }

    if (requested === "CUSTOMER" && !req.user.jobSeekerProfile) {
      const portfolioSlug = `${slugify(req.user.name) || "talent"}-${req.user.id.slice(-4)}`;
      await prisma.jobSeekerProfile.create({
        data: {
          userId: req.user.id,
          headline: `${req.user.companyProfile?.name || req.user.name} · Candidate Profile`,
          portfolioSlug,
        },
      });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { activeSegment: requested },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: { userSkills: { include: { skill: true } } },
        },
      },
    });

    return res.json({ user: formatUserResponse(updated) });
  } catch (err) {
    console.error("Switch segment error:", err);
    return res.status(500).json({ error: "Failed to switch segment." });
  }
}

export async function enableVendorSegment(req, res) {
  try {
    const { companyName, industry = "Technology", location = "Remote", website, description } =
      req.body;

    if (!req.user.companyProfile && !String(companyName || "").trim()) {
      return res
        .status(400)
        .json({ error: "Company name is required to activate the Vendor segment." });
    }

    if (!req.user.companyProfile) {
      await prisma.companyProfile.create({
        data: {
          userId: req.user.id,
          name: String(companyName).trim(),
          industry: String(industry || "Technology").trim(),
          location: String(location || "Remote").trim(),
          website: website ? String(website).trim() : null,
          description: description ? String(description).trim() : null,
          verificationStatus: "PENDING",
        },
      });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        isVendor: true,
        isCustomer: true,
        activeSegment: "VENDOR",
      },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: { userSkills: { include: { skill: true } } },
        },
      },
    });

    return res.json({ user: formatUserResponse(updated) });
  } catch (err) {
    console.error("Enable vendor error:", err);
    return res.status(500).json({ error: "Failed to enable Vendor segment." });
  }
}

export async function updateUserStatus(req, res) {
  const { id } = req.params;
  const status = req.body.status === "SUSPENDED" ? "SUSPENDED" : "ACTIVE";
  if (id === req.user.id) {
    return res
      .status(400)
      .json({ error: "You cannot suspend your own admin account." });
  }
  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: { id: true, name: true, email: true, role: true, status: true },
  });
  return res.json({ user });
}
