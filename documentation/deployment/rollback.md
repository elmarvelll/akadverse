# Rollout and rollback

Review the complete working diff on marvelous/refactor_elearning before committing. No push, merge, deployment, OAuth configuration change or production migration is performed by this restructuring. Current baseline is recorded in audits/codebase-inventory.md. A baseline archive and developer patch are local recovery aids under /private/tmp/akadverse-restructure-baseline, not a remote backup.

Deploy to an isolated preview after CI passes. Test old bookmarked URLs as well as canonical URLs. APIs, OAuth callbacks, payment callbacks and cron paths remain stable. If deployment fails, redeploy the previous application commit; no database migration rollback is required for this structural change. Preserve unrelated developer edits during any Git rollback.
