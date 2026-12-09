import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: Number(process.env.PORT || 5000),
  jwtSecret:
    process.env.JWT_SECRET || "talentbridge-capstone-jwt-secret-2026",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
};
