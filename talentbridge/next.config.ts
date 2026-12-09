import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["@prisma/client", "prisma"],
  outputFileTracingIncludes: {
    "/api/**": ["./prisma/dev.db"],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
