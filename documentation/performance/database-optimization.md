# Database performance findings

Academic authorization can load membership/user/profile and resource scope across databases before data queries. Those checks are semantically important. Productivity already uses selective graph loading and user-locked transactions. No query rewrite, new index or connection-limit change was made during structural relocation.

Measure representative authenticated endpoint query counts against isolated data before proposing query consolidation. Do not remove tenant checks to reduce query counts. Deployed response latency and query count were not measured in this task.
