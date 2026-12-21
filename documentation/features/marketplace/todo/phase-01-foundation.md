> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Phase 1 — Foundation

## Objective

Authentication, database schema, and the base routing/ownership primitives everything else builds on.

## Status: ✅ Done (for what this phase needs)

- [x] NextAuth (Credentials + Google), JWT sessions — `src/auth.ts`
- [x] Edge-runtime route protection — `src/proxy.ts`
- [x] Prisma schema + MySQL — `prisma/schema.prisma`
- [x] Shared ownership guard — `src/services/marketplace/business/business-ownership.service.ts#requireOwnedBusiness`
- [x] Cloudinary image upload — `src/lib/storage/cloudinary.client.ts`, `/api/marketplace/uploads`
- [x] Paystack integration primitives (bank list, account resolution, transaction verify) — `src/lib/payments/paystack.client.ts`

## Dependencies

None — this is the base layer.

## Relevant systems

All of them depend on this phase.

## Notes for whoever picks this up next

Nothing outstanding here structurally. If a Marketplace-specific role/permission model is ever needed (beyond ownership-based checks), it would extend this phase — see [`../security/authentication-and-authorization.md`](../security/authentication-and-authorization.md) for why there currently isn't one.
