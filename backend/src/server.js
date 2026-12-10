import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { getUploadsSubdir } from "./middleware/upload.js";
import { ensureDatabaseSeeded } from "./services/seedService.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import atsRoutes from "./routes/atsRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = [
  config.frontendUrl,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads/logos", express.static(getUploadsSubdir("logos")));
app.use("/uploads/videos", express.static(getUploadsSubdir("videos")));
app.use("/uploads/resumes", express.static(getUploadsSubdir("resumes")));

let seedPromise = null;
app.use("/api", async (_req, _res, next) => {
  try {
    if (!seedPromise) {
      seedPromise = ensureDatabaseSeeded();
    }
    await seedPromise;
    next();
  } catch (err) {
    seedPromise = null;
    next(err);
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "TalentBridge API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/ats", atsRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((err, _req, res, _next) => {
  console.error("Unhandled backend error:", err);
  const status =
    err.status || (err.name === "MulterError" ? 400 : 500);
  res.status(status).json({ error: err.message || "Internal server error" });
});

if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  ensureDatabaseSeeded()
    .then(() => {
      app.listen(config.port, () => {
        console.log(`TalentBridge Backend running on http://localhost:${config.port}`);
      });
    })
    .catch((err) => {
      console.error("Failed to initialize database:", err);
      process.exit(1);
    });
}

export default app;
