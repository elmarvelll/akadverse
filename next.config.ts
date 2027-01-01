import type { NextConfig } from "next";
import { LEGACY_REDIRECTS } from "./src/config/legacy-routes.config";

const nextConfig: NextConfig = {
  // Spreadsheet parsing runs only on the server; load its Node-specific dependency natively.
  serverExternalPackages: ["exceljs"],
  // The onboarding browser tests run a second dev server against the local test databases (playwright.onboarding.config.ts).
  // Next allows one dev server per output folder, so that one uses its own.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  async redirects() { return LEGACY_REDIRECTS; },
  // Keep secrets and bulky non-runtime files out of the serverless bundles. Originally added because bundling the
  // Prisma-generated E-Learning client traced the WHOLE project (measured: .env* files, the 9 MB CCMAS PDF, scripts); that
  // client is now loaded natively (see src/lib/database/elearning.ts), so this is a guard rather than the fix. None are read at runtime.
  outputFileTracingExcludes: {
    "/*": ["./.env*", "./akadverse-productivity-ai/.env*", "./akadverse-productivity-ai/.venv/**", "./akadverse-productivity-ai/**/__pycache__/**", "./.cleanup-backups/**", "./.vercel/**", "./docs/**", "./scripts/**", "./tests/**", "./e2e/**", "./prisma/migrations/**", "./src/lib/resources/**"],
  },
  // src/lib/database/elearning.ts loads the E-Learning Prisma client with a native require that Turbopack deliberately doesn't
  // follow, so the files that client needs at runtime (its entry, runtime, schema and the platform's query engine
  // binary) must be traced explicitly. Keep in sync with prisma/elearning/schema.prisma's generator `output`.
  outputFileTracingIncludes: {
    "/api/e-learning/pdfjs/**": ["./node_modules/pdfjs-dist/package.json", "./node_modules/pdfjs-dist/build/pdf.worker.min.mjs", "./node_modules/pdfjs-dist/cmaps/**", "./node_modules/pdfjs-dist/standard_fonts/**", "./node_modules/pdfjs-dist/wasm/**"],
    "/*": [
      // Next 16.3 loads this at startup even in production. Vercel's runtime
      // tracing omits it because it lives under Next's dev directory.
      "./node_modules/next/dist/server/dev/browser-logs/file-logger.js",
      "./src/generated/prisma-elearning/package.json",
      "./src/generated/prisma-elearning/index.js",
      "./src/generated/prisma-elearning/runtime/library.js",
      "./src/generated/prisma-elearning/schema.prisma",
      "./src/generated/prisma-elearning/libquery_engine-*",
    ],
  },
  images: {
    remotePatterns: [
      // Mock "Popular Products"/"Popular Skills" listings (see
      // src/services/marketplace/) are hotlinked from Unsplash.
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Real product/business photos uploaded via
      // src/lib/storage/cloudinary.client.ts — e.g. product search
      // results on the Explore page.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
    allowedDevOrigins: ["192.168.101.20"],
};

export default nextConfig;
