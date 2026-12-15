# AkadVerse

AkadVerse is the host application at the repository root. See
[the local development guide](for_Developers/README.md) for setup.

The integrated Productivity Layer opens at `/studashboard/productivity-layer`
using AkadVerse authentication and the Core Prisma database. See the
[integration guide](docs/productivity-integration.md) for data mapping, migration,
explicit local-data import, validation limits and rollback. Apply the prepared
migration to a confirmed development database before using the feature.

The original [schedule-manager](schedule-manager/README.md) remains available for
exporting existing browser records. It retains its own npm scripts and checks;
root checks exclude that standalone app and checkpoint copies.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

The whole site uses one font, Google Sans, loaded in `src/app/layout.tsx` with [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) and set as `--font-sans` in `src/app/globals.css`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Environment variables on Vercel

Local env files (`.env`, `.env.local`) are git-ignored and never uploaded by Git. To copy your local variables to Vercel without typing them
into the dashboard, run `npm run sync:vercel-env` (Production) — see [`docs/runbooks/vercel-environment-sync.md`](docs/runbooks/vercel-environment-sync.md)
for first-time setup (`vercel login`, `vercel link`), Preview/Development, options and security notes. Changed variables apply to the next deployment.
