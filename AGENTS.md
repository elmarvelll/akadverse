<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# E-Learning spec citations

Code comments and docs throughout this repo cite "AGENTS.md §N" for the E-Learning system (e.g. "AGENTS.md §9"). That's a naming mistake from early in that work — those numbered sections were never actually added to this file. They live in **[`docs/features/e-learning/spec.md`](docs/features/e-learning/spec.md)**, whose §N numbering matches every such citation exactly. Read `AGENTS.md §9` as `docs/features/e-learning/spec.md §9`. See [`docs/features/e-learning/README.md`](docs/features/e-learning/README.md) for the rest of that system's documentation.

# Documentation rules

- People write `docs/`. Scripts write `.local/` (git-ignored).
- Do not create reports, audits, logs, plans or summaries in `docs/`. Plans go in `todo/`.
- Record what changed as one line in `CHANGELOG.md`, under Unreleased, ending with the author's name.
- Only edit a guide in `docs/` when your change makes it wrong.

# Tests

Tests go in a `__tests__` folder next to the code they cover. Database tests end in `.db.test.ts`. Shared helpers go in `tests/`.
