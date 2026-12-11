import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { slugify } from "../utils/helpers.js";

export function getUserSegments(user) {
  if (!user) {
    return {
      customer: false,
      vendor: false,
      admin: false,
      activeSegment: "CUSTOMER",
    };
  }
  const admin = user.role === "ADMIN";
  const vendor = Boolean(user.isVendor || user.role === "EMPLOYER" || user.companyProfile);
  // Every vendor in the app can also act as a customer to other vendors.
  const customer = admin ? false : Boolean(user.isCustomer ?? true);

  let activeSegment = user.activeSegment;
  if (
    !(
      (activeSegment === "ADMIN" && admin) ||
      (activeSegment === "VENDOR" && vendor) ||
      (activeSegment === "CUSTOMER" && customer)
    )
  ) {
    activeSegment = admin ? "ADMIN" : vendor ? "VENDOR" : "CUSTOMER";
  }

  return { customer, vendor, admin, activeSegment };
}

export function signToken(user) {
  const segments = getUserSegments(user);
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      companyName: user.companyProfile?.name || null,
      segments: { customer: segments.customer, vendor: segments.vendor },
    },
    config.jwtSecret,
    { expiresIn: "7d" }
  );
}

const USER_RELATIONS = {
  companyProfile: true,
  jobSeekerProfile: {
    include: {
      userSkills: { include: { skill: true } },
    },
  },
};

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;
    if (!token) {
      req.user = null;
      return next();
    }
    const decoded = jwt.verify(token, config.jwtSecret);
    let user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: USER_RELATIONS,
    });

    if (!user && decoded.email) {
      user = await prisma.user.findUnique({
        where: { email: String(decoded.email).toLowerCase() },
        include: USER_RELATIONS,
      });
    }

    // Re-hydrate a validly signed JWT user if a fresh serverless SQLite /tmp container does not yet have them
    if (!user && decoded.email) {
      const normalizedEmail = String(decoded.email).toLowerCase();
      const isVendor = Boolean(decoded.segments?.vendor || decoded.role === "EMPLOYER");
      const isCustomer = Boolean(
        decoded.segments?.customer ?? (decoded.role !== "ADMIN")
      );
      const activeSegment =
        decoded.role === "ADMIN" ? "ADMIN" : isVendor ? "VENDOR" : "CUSTOMER";
      const safeSlug = `${slugify(decoded.name || "talent") || "talent"}-${String(
        decoded.userId || Date.now()
      ).slice(-5)}`;

      user = await prisma.user.upsert({
        where: { email: normalizedEmail },
        update: {},
        create: {
          id: decoded.userId,
          name: decoded.name || "TalentBridge User",
          email: normalizedEmail,
          passwordHash: "$2a$10$rehydratedsessionplaceholder00000000000000000000000000",
          role: decoded.role || "JOB_SEEKER",
          isCustomer,
          isVendor,
          activeSegment,
          status: "ACTIVE",
          emailVerified: true,
          ...(isCustomer
            ? {
                jobSeekerProfile: {
                  create: {
                    headline: "Software & Tech Professional",
                    currentLevel: "Junior Developer",
                    targetLevel: "Full Stack Developer",
                    portfolioSlug: safeSlug,
                  },
                },
              }
            : {}),
          ...(isVendor
            ? {
                companyProfile: {
                  create: {
                    name: decoded.companyName || `${decoded.name || "Partner"} Co.`,
                    verificationStatus: "PENDING",
                  },
                },
              }
            : {}),
        },
        include: USER_RELATIONS,
      });
    }

    if (!user || user.status === "SUSPENDED") {
      req.user = null;
      return next();
    }
    req.user = user;
    next();
  } catch {
    req.user = null;
    next();
  }
}

export function requireAuth(req, res, next) {
  return optionalAuth(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    next();
  });
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${roles.join(" or ")}.`,
      });
    }
    next();
  };
}

export function requireSegment(...segments) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    const userSegs = getUserSegments(req.user);
    const hasAccess = segments.some((seg) => {
      if (seg === "CUSTOMER") return userSegs.customer;
      if (seg === "VENDOR") return userSegs.vendor;
      if (seg === "ADMIN") return userSegs.admin;
      return false;
    });
    if (!hasAccess) {
      return res.status(403).json({
        error: `Access denied. Required segment: ${segments.join(" or ")}.`,
      });
    }
    next();
  };
}
