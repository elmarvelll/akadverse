import { createHash } from "node:crypto";

// A database/environment switch must not reuse another target's persistent data.
// Only a digest is used in internal keys/tags; credentials are never returned.
export const signupCacheScope = createHash("sha256")
  .update(JSON.stringify([process.env.VERCEL_ENV ?? process.env.NODE_ENV, process.env.DATABASE_URL, process.env.ELEARNING_DATABASE_URL]))
  .digest("hex").slice(0, 24);
export const institutionListTag = `signup:${signupCacheScope}:list`;
export const institutionConfigurationsTag = `signup:${signupCacheScope}:configurations`;
export const academicOptionsTag = `signup:${signupCacheScope}:academics`;
export const institutionConfigurationTag = (id: string) => `signup:${signupCacheScope}:configuration:${id}`;
export const institutionAcademicsTag = (id: string) => `signup:${signupCacheScope}:academics:${id}`;
