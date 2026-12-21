# Performance baseline

Baseline commit: 0d8caaa09901409d9aebbf0ad98da0646fdebec2. Source inventory: 1907 files, 46,831,798 bytes, excluding ignored generated/dependency/local-secret content. Original production build compiled its bundle in 25 seconds but failed type checking; full elapsed attempt was 94.82 seconds. These are not successful end-to-end build measurements.

The isolated baseline suite took 459911.155369 ms under concurrent local verification load. Before/after runs do not control machine contention or warm caches; do not interpret their wall-clock difference as application latency improvement.

Authenticated deployed API latency, database query counts, initial client bundle size, all-dashboard loading and live AI latency were not collected. No values are invented for those metrics.
