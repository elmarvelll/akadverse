# Codebase inventory

Baseline: `0d8caaa09901409d9aebbf0ad98da0646fdebec2`, branch `marvelous/refactor_elearning`.

Inventoried 1907 existing tracked/non-ignored files (46,831,798 bytes). See [machine-readable inventory](source-inventory.json) for hashes, exports, resolved imports, consumers, environment-variable names, client/server markers, database usage and initial ownership classification. Static classification is evidence for review, not proof of runtime reachability or a claim that every business rule has been manually reviewed.

Generated clients, `.next`, dependencies, binaries and ignored secrets are excluded from implementation scanning. Independent Python and schedule-manager applications retain deployment boundaries.

## Existing developer work

Four deleted pages: dean, VC, faculty AI Studio and faculty Main Menu. Existing whitespace edits in `src/lib/otp.ts`. These deletions are preserved; retired interfaces are not recreated. Baseline commit archive and developer patch are saved outside Git in `/private/tmp/akadverse-restructure-baseline/`. This is a local recovery artifact, not a durable remote backup.

## Architecture

Next 16.3.3, React 19, NextAuth v4 JWT sessions, Node 24, npm lockfile. Core/Marketplace Prisma runtime is composed from public and marketplace schema inputs; academic database has a separately generated client. Routes contain significant React implementations. Root services use `@/services` alias. Marketplace access requires student role independently of the `isAdmin` flag. Academic membership is checked against fresh Core state; tenant query scoping and legacy academic membership are distinct paths.
