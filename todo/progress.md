# Progress: roles, onboarding and academic separation

Working file for [roles-and-onboarding.md](roles-and-onboarding.md) and
[phase-2-academic-separation.md](phase-2-academic-separation.md). If a session ends, read
this first and carry on from **Next**.

## How we work (from 23 Dec 2026)

- Build everything left, phase 2 step 3 to the end of phase 7, without stopping for approval.
  This replaces the checkpoints.
- Keep the planned order; finish phase 2 before phase 3.
- After each step: the affected tests. After each phase: typecheck, lint, check:architecture,
  build and the full `npm test`.
- Commit each passing step on `ysabel/roles-and-onboarding` ("feat:", "fix:" or "test:").
  Never commit failing work. Never push, merge, force, reset, restore, stash or clean.
- Never skip, delete or loosen a test to make it pass.
- Unclear: pick the safest option that fits the plan, write it under Decisions, carry on.
- Before each commit, read the diff for missing permission checks, data crossing schools,
  and saves without a school.
- Stop only for: a hosted database, a real secret, a real email; the same problem failing
  after three different attempts; a plan contradiction that affects security or data.
- Never: connect to staging or production, read an .env backup, build "university leaves".
- Playwright tests create their own data in the local **test** database only.

## Done

- Phase 0, phase 1 (committed and pushed earlier).
- Phase 2 step 1: per-school keys patch, AI `institutionId` columns, `BuddyListing.institutionId`.
- Phase 2 step 2: `npm run elearning:ownership` (preview, `--apply`, `--only`, `--undo`).

## In progress

- Phase 2 step 3: every write sets `institutionId`.

## Next

- Phase 2 steps 4–17, then phases 3–7, then the browser tests.

## Decisions made for you

(Each one: what, why, date.)

## Problems

(None yet.)
