> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../README.md) and dated audit evidence for current paths and verification.

# Study Zone — Resource-Level Authorization

## Required boundary

Study Zone must authorize access at the resource level, not only at the page or feature level. A signed-in student must not gain access to an uploaded learning resource merely because they can open a Study Zone page.

## Current status

The final resource retrieval flow is pending the user's build guide. The existing My Learning material access behavior is the likely source of reusable authorization logic, but Study Zone must not assume that reuse is safe until the inputs, registration checks, offering scope, and storage URL behavior are verified.

## Minimum checks to preserve

- Re-derive the authenticated student server-side.
- Confirm the student is registered for the relevant course offering.
- Confirm the requested resource belongs to that offering.
- Keep storage credentials and signed URL generation server-only.
- Do not trust a course, offering, or resource identifier supplied by the client without re-checking ownership/scope.
- Return an appropriate authorization error without leaking resource metadata.

## Open decision

The build guide must define whether Study Zone retrieves resources by reusing the existing My Learning service, by introducing a shared resource-access service, or by adding a Study Zone-specific read service that delegates to the existing authorization primitive.
