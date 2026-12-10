import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

if (isProd && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable must be configured in production.");
}

export const config = {
  port: Number(process.env.PORT || 5000),
  jwtSecret:
    process.env.JWT_SECRET ||
    `dev-ephemeral-${crypto.createHash("sha256").update(process.cwd()).digest("hex").slice(0, 24)}`,
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
};
