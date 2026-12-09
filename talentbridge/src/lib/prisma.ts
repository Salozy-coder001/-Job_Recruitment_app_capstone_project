import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatasourceUrl(): string | undefined {
  if (!process.env.VERCEL) {
    return undefined;
  }

  const tmpDb = "/tmp/dev.db";
  if (!fs.existsSync(tmpDb)) {
    const bundledDb = path.join(process.cwd(), "prisma", "dev.db");
    if (fs.existsSync(bundledDb)) {
      fs.copyFileSync(bundledDb, tmpDb);
    }
  }
  return `file:${tmpDb}`;
}

const datasourceUrl = resolveDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
