# AkadVerse

AkadVerse is the root Next.js application. Start with the [engineering documentation](documentation/README.md), [local setup](documentation/developers/getting-started.md), and [current restructuring audit](documentation/audits/restructuring-report.md).

The Python productivity AI service remains in akadverse-productivity-ai/ and the original schedule-manager/ remains available for existing data export. Database models and deployment boundaries are preserved.

Everyday commands: npm run dev, npm run typecheck, npm run lint, npm test, npm run build. Use Node 24+ and npm ci. Tests and tools now live under dev/; production services are in src/services/.

Canonical student/faculty hubs are /student/dashboard and /faculty/dashboard. Academic workspaces are /student/e-learning, /faculty/e-learning, /hod/e-learning and /dapu/e-learning. Legacy URLs redirect. API URLs remain unchanged.

Do not run resets, seeds, payment calls or email verification against production/shared staging. See the [test setup guide](documentation/testing/running-tests.md) for isolated database requirements.
