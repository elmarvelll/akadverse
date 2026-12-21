# Signup caching change review

This patch compares this task’s changes with the working files captured before implementation. It preserves the repository’s earlier uncommitted refactor. No commit or staging was performed.

[Complete code diff](signup-caching.diff) · [Implementation and deployment instructions](../architecture/signup-caching.md)

## Changed files (27)

| File | Change |
| --- | --- |

| [.env.example](../../.env.example) | modified |

| [dev/scripts/verify-signup-transitions.mjs](../../dev/scripts/verify-signup-transitions.mjs) | modified |

| [dev/tests/cache/browser-cache.test.ts](../../dev/tests/cache/browser-cache.test.ts) | added |

| [dev/tests/cache/institution-browser-cache.test.ts](../../dev/tests/cache/institution-browser-cache.test.ts) | added |

| [dev/tests/cache/institution-server-cache.test.ts](../../dev/tests/cache/institution-server-cache.test.ts) | added |

| [dev/tests/cache/invalidation-routes.test.ts](../../dev/tests/cache/invalidation-routes.test.ts) | added |

| [dev/tests/institutions/services.test.ts](../../dev/tests/institutions/services.test.ts) | modified |

| [dev/tests/institutions/signup-options-route.test.ts](../../dev/tests/institutions/signup-options-route.test.ts) | modified |

| [documentation/architecture/signup-caching.md](../../documentation/architecture/signup-caching.md) | added |

| [src/app/api/admin/signup-cache/route.ts](../../src/app/api/admin/signup-cache/route.ts) | added |

| [src/app/api/signup/institutions/route.ts](../../src/app/api/signup/institutions/route.ts) | modified |

| [src/app/api/signup/student/options/route.ts](../../src/app/api/signup/student/options/route.ts) | modified |

| [src/app/api/webhooks/signup-cache/route.ts](../../src/app/api/webhooks/signup-cache/route.ts) | added |

| [src/features/auth/signup/InstitutionPicker.tsx](../../src/features/auth/signup/InstitutionPicker.tsx) | modified |

| [src/features/auth/signup/StaffSignup.tsx](../../src/features/auth/signup/StaffSignup.tsx) | modified |

| [src/features/auth/signup/StudentSignup.tsx](../../src/features/auth/signup/StudentSignup.tsx) | modified |

| [src/lib/cache/README.md](../../src/lib/cache/README.md) | added |

| [src/lib/cache/browser-cache.ts](../../src/lib/cache/browser-cache.ts) | added |

| [src/lib/cache/institutions/browser.ts](../../src/lib/cache/institutions/browser.ts) | added |

| [src/lib/cache/institutions/invalidation.server.ts](../../src/lib/cache/institutions/invalidation.server.ts) | added |

| [src/lib/cache/institutions/server.ts](../../src/lib/cache/institutions/server.ts) | added |

| [src/lib/cache/institutions/tags.server.ts](../../src/lib/cache/institutions/tags.server.ts) | added |

| [src/lib/cache/institutions/types.ts](../../src/lib/cache/institutions/types.ts) | added |

| [src/services/e-learning/student-management/signup-academics.service.ts](../../src/services/e-learning/student-management/signup-academics.service.ts) | modified |

| [src/services/institutions/admin.ts](../../src/services/institutions/admin.ts) | modified |

| [todo/institution-list-caching.md](../../todo/institution-list-caching.md) | modified |

| [todo/signup-browser-cache-and-errors.md](../../todo/signup-browser-cache-and-errors.md) | modified |


The diff and this review index are additional generated review artifacts, excluded from the patch itself to avoid self-reference.
