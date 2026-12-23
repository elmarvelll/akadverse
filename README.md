# AkadVerse

AkadVerse is a Next.js app for universities: E-Learning, a student Marketplace and a Productivity Layer, for multiple institutions. The Python Productivity Assistant in `akadverse-productivity-ai/` deploys separately.

- [Setup](docs/setup.md): run it locally (Node 24+)
- [Documentation](docs/README.md): architecture, deployment, security and features
- [CHANGELOG.md](CHANGELOG.md): what changed, and who changed it

Everyday commands: `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

Never run resets, seeds, payment calls or email verification against production or staging. Staging shares production's databases.
