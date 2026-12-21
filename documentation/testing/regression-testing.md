# Regression verification

Full original snapshot: 732/734 passed; 2 failed. Full final source: 750/750 passed; 0 failed; 0 skipped.

The comprehensive run uses a newly created Core database plus a separate academic database in an isolated pgvector container. Core public migrations, academic schema/extensions/constraints and marketplace schema migrations are applied only there. Fake providers and the existing test environment guard isolate payment, email, storage and AI side effects.

The suite covers credential sessions/password reset, institutional policy and tenant scoping, registration/approval, academic resources/classrooms, Stuwart conversations/attachments/revisions, marketplace pricing/checkout/delivery/escrow/outbox, productivity persistence/scheduling/groups, speech, and security guards to the extent of existing tests. Test names/assertions are retained; path and canonical URL expectations are updated.

| Area | Verification | Limit |
|---|---|---|
| Auth/session/OTP/password reset | Existing unit/integration suites | Live Google/Microsoft token exchange and delivered email unverified |
| Canonical/legacy navigation | Framework config and real proxy regressions | No deployed OAuth/client configuration changes |
| Institution isolation | Existing policy and multi-institution database tests | Not a proof of every legacy academic code path |
| Marketplace finance and delivery | Existing isolated database/provider fixtures | No live money movement |
| Productivity/assistant/voice | Existing suites and mocked providers | No paid live AI/speech calls |
| Signup responsive UI | 10 browser checks, three viewport widths, reduced motion/dark mode | Intercepted API responses |
| Hub UI/navigation | 8 browser fixture checks | Synthetic student user |
| All role dashboards | Build/type checks and existing tests | No complete before/after screenshot set for each role |

Current fixture screenshots were visually inspected. The disposable test container and local browser server were stopped after verification. They are post-change evidence, not a pixel-perfect before/after comparison. The signup screenshot intentionally uses mocked provider discovery and can show its provider warning. Existing detailed browser scripts remain available under dev/scripts with updated paths.

No tests were deleted, skipped or weakened to obtain a passing result. The test of developer-removed faculty pages now asserts their absence, while retained retired pages still assert notFound. [Full command audit](../audits/baseline-verification.md).
