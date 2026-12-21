> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../README.md) and dated audit evidence for current paths and verification.

# Decision: Study Zone is separate from My Learning

## Decision

Study Zone is a distinct feature area. It may reuse approved My Learning service functions, but it must not be treated as a rename or duplicate implementation of My Learning.

## Reason

The requested Study Zone domains include Learning Resources, Academic Study, and Career Study, which have a broader organization than the current My Learning experience.

## Consequence

Shared behavior must be extracted or reused deliberately. Any authorization-sensitive reuse must be documented and tested before it is consumed by Study Zone.
