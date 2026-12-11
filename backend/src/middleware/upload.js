import multer from "multer";
import os from "os";
import path from "path";
import fs from "fs";

export function getUploadsSubdir(subDir) {
  const root = process.env.VERCEL
    ? path.join(os.tmpdir(), "talentbridge-uploads")
    : path.join(process.cwd(), "uploads");
  const dest = path.join(root, subDir);
  fs.mkdirSync(dest, { recursive: true });
  return dest;
}

function makeStorage(subDir) {
  const dest = getUploadsSubdir(subDir);
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (_req, file, cb) => {
      const safe = path
        .basename(file.originalname || "file")
        .replace(/[^a-zA-Z0-9._-]/g, "_");
      cb(null, `${Date.now()}-${safe}`);
    },
  });
}

function makeFileFilter(allowedExts, allowedMimePrefixes, label) {
  return (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = String(file.mimetype || "").toLowerCase();
    const extOk = allowedExts.includes(ext);
    const mimeOk = allowedMimePrefixes.some((prefix) => mime.startsWith(prefix));
    if (extOk || mimeOk) {
      return cb(null, true);
    }
    const err = new Error(`Unsupported ${label} file type.`);
    err.status = 400;
    return cb(err);
  };
}

export const uploadResume = multer({
  storage: makeStorage("resumes"),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: makeFileFilter(
    [".pdf", ".txt", ".md", ".doc", ".docx"],
    [
      "application/pdf",
      "text/plain",
      "text/markdown",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    "resume"
  ),
});

export const uploadLogo = multer({
  storage: makeStorage("logos"),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: makeFileFilter(
    [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"],
    ["image/"],
    "image"
  ),
});

export const uploadVideo = multer({
  storage: makeStorage("videos"),
  limits: { fileSize: 40 * 1024 * 1024 },
  fileFilter: makeFileFilter(
    [".webm", ".mp4", ".mov", ".3gp", ".3gpp", ".m4v"],
    ["video/"],
    "video"
  ),
});
