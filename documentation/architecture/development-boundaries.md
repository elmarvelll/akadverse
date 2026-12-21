# Development and deployment boundaries

Tests, verification scripts, local setup and seeds are under dev. Package scripts, CI paths, browser harness imports and generator repository-root calculations are updated. Prisma generation scripts are build-time requirements and must remain available to postinstall/build even though they live under dev/scripts. Output tracing excludes dev tooling from serverless runtime bundles; upload exclusions do not exclude required build scripts.

The optional development login provider remains guarded runtime code because NextAuth imports it to determine provider availability. Moving it into dev would create a prohibited production-to-dev import. The local storage driver similarly remains a guarded infrastructure adapter and rejects Vercel execution.

The independent Python deployment and schedule-manager app retain their roots and package boundaries. Historical MySQL migrations are retained. No live secret rotation, external deployment change or production migration occurs as part of this restructuring.
