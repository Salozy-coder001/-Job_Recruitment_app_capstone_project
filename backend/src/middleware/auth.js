import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { prisma } from "../config/prisma.js";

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
      segments: { customer: segments.customer, vendor: segments.vendor },
    },
    config.jwtSecret,
    { expiresIn: "7d" }
  );
}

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
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        companyProfile: true,
        jobSeekerProfile: {
          include: {
            userSkills: { include: { skill: true } },
          },
        },
      },
    });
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
