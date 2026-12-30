// Keep staging compute close to its databases; other deployments retain the project defaults.
const isStaging = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "staging";

export const config = {
  ...(isStaging ? { regions: ["fra1"] } : {}),
  "crons": [
    {
      "path": "/api/cron/deliverer-inventory",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/delivery-schedule",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/ai-ingest",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/revision-generation",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/learning-ai",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/onboarding-cleanup",
      "schedule": "0 0 * * *"
    },
    {
      "path": "/api/cron/academic-timelines",
      "schedule": "0 0 * * *"
    }
  ]
};
