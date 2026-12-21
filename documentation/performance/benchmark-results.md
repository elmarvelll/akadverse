# Measured results and limits

| Metric | Before | After | Difference | Method |
|---|---|---|---|---|
| Original non-ignored file inventory | 1907 files | 2138 files at report snapshot | Includes new documentation/adapters | Git file inventory + working-file existence |
| Original inventory bytes | 46,831,798 | 50,584,491 at snapshot | Includes audit JSON and documentation; not a bundle metric | File stat |
| Build attempt elapsed | 94.82s, failed type check | {'exitCode': 0, 'seconds': 53.5} | Not comparable if either attempt failed | Python monotonic process timer |
| Full local test runtime | 459911.155369ms | 166011.765782ms | Not an application speed claim | Node test runner summary |
| Deployed API / AI latency | Not measured | Not measured | N/A | Requires controlled authenticated environments |
| Client bundle size | No trustworthy completed baseline | Not compared | N/A | Baseline build failed |

Folder relocation is not a runtime optimization by itself. No cache freshness, database index, query rewrite, model selection or prompt changes were made. Retained duplicate/large artifacts were reported rather than deleted; claimed disk savings from cleanup: zero.
