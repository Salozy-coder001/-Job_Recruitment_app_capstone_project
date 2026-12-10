import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const globalForPrisma = globalThis;

function resolveVercelDatabaseUrl() {
  if (!process.env.VERCEL) {
    return process.env.DATABASE_URL;
  }

  const tmpDb = "/tmp/dev.db";
  const bundledDb = path.resolve(__dirname, "../../prisma/dev.db");
  if (!fs.existsSync(tmpDb) && fs.existsSync(bundledDb)) {
    fs.copyFileSync(bundledDb, tmpDb);
  }
  const url = `file:${tmpDb}`;
  process.env.DATABASE_URL = url;
  return url;
}

const datasourceUrl = resolveVercelDatabaseUrl();

export const prisma =
  globalForPrisma.__tbPrisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.__tbPrisma = prisma;
}
