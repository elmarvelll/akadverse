# Frontend performance findings

Study Zone includes office/PDF viewers, rich learning Markdown, capture and voice UI. Productivity has a large workspace client. Moving them into features does not itself reduce client JavaScript or query latency. Existing dynamic imports and provider scope are preserved. The marketplace notification provider remains one per active route subtree.

Consider route-specific bundle measurements before changing loading strategy. Auth, sidebar and global root providers were not expanded to import feature implementations. No cache freshness, suspense timing or UI design was intentionally changed for performance.
