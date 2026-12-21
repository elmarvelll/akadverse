# Technical debt

- Baseline lint rejects two native selects in InstitutionsPanel (existing UI; no redesign undertaken).
- Developer-deleted dean/VC pages are still referenced by role home mapping; roles remain in Prisma. Retain unsupported destinations as documented limitation, without recreating deleted placeholders.
- Existing platform-navigation test imports two developer-deleted faculty pages. Preserve deletion, update retirement regression to assert absence rather than reintroduce pages.
- Academic services combine legacy workspace access with separate tenant scoping extension. Structural changes must preserve existing guard calls and query filters; full multi-institution integration tests need a disposable database.
- Several large client views and many one-line JSX files complicate review. Extract files without redesign or query changes first.
- Root services alias and broad app-level component paths obscure ownership.
- Existing documentation contains historical implementation snapshots. Retain history but distinguish it from current architecture.
