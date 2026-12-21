# Signup performance audit — 2026-12-20

## Result

The reported `GET /signup ... 1102ms` is consistent with local development overhead, not a database query performed by the page's server render. The first observed HTML request in this audit took **1,097 ms**; subsequent requests took **89–232 ms**. The existing production build returned the same route in **8–18 ms** locally.

There is a separate, larger signup-readiness problem: client rendering and uncached database-backed API requests delay usable controls and reload the form when roles change. Improving only the HTML request will not fix those later delays.

## Scope and method

- Existing development server at localhost:3000; it was not restarted or reconfigured.
- Isolated production server using the existing successful build and the development/test database configuration. `/signup` is recorded as a complete static response in `.next/prerender-manifest.json`.
- Node v24.19.0, Next.js 16.3.3, React 19.2.8, headless installed Google Chrome.
- Desktop viewport 1280×1000 and mobile viewport 390×1000. No CPU or network throttling; animation preference was reduced motion.
- Browser requests were intercepted to allow GET/HEAD only. Interception disables normal browser HTTP caching: repeated browser loads measure a warmed server/module/database context, not a browser-cache hit benchmark. The production server's static-response and image caches still operate.
- No signup submissions, OTP emails, OAuth logins, accounts, ownership updates, configuration mutations, or production database writes. Zero non-GET/HEAD requests were attempted. The temporary production server and browser were closed afterward.
- Read-only `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` assessed PostgreSQL execution independently of API/network timings.
- This is a small localhost laboratory sample, not deployed Vercel latency or real-user percentile evidence. The exact original request's internal compile/render breakdown was not supplied, so its 1,102 ms cannot be divided precisely from that log alone.

Evidence: [browser and HTTP measurements](measurements.json), [query plans](query-plans.json).

## 1. HTML response versus usable form

| Measurement | Observed time |
| --- | ---: |
| First observed development HTML request | 1,097 ms |
| Next five development HTML requests | 230, 196, 232, 89, 129 ms |
| Second development batch, first request | 909 ms |
| Second development batch, remaining requests | 138–338 ms |
| Production HTML, five warm-server requests | 18, 11, 8, 10, 9 ms |
| First production desktop institution picker ready | 4,541 ms |
| Second production desktop institution picker ready | 1,024 ms |
| Production mobile picker ready, server already warm | 885 ms |

The HTML-only measurements run without executing browser JavaScript. Browser readiness additionally includes hydration, scripts, API requests, and rendering. Browser timing is not the same metric as the Next.js route log.

`src/proxy.ts` explicitly allows `/signup` before token lookup. The page adapter and auth layout perform no database reads. `InstitutionPicker` starts its list request in a browser effect after mounting. Database latency therefore explains the disabled/loading institution picker, not a direct SQL dependency of the `/signup` HTML response.

Production HTML had `x-nextjs-cache: HIT` and `Cache-Control: s-maxage=31536000`; development HTML used `no-cache, must-revalidate`. These different execution/cache modes make development logs unsuitable as production performance targets.

## 2. The form waits for browser rendering

`src/features/auth/signup/views/PageView.tsx` wraps the entire `SignUpForm` in:

```tsx
<Suspense fallback={null}>
  <SignUpForm />
</Suspense>
```

`SignUpForm` calls `useSearchParams`. In this static production route, the nearest Suspense boundary is client-rendered. The built HTML explicitly contains the client-rendering bailout and contains none of `Join Akadverse`, `su-role`, or `su-institution`. The auth shell is present, but signup controls wait for JavaScript.

**Recommendation:** provide a useful server-rendered fallback immediately, and consider isolating URL/Google-context handling in a smaller boundary so more of the signup shell and controls can be prerendered. Preserve correct Google/error query handling. A fallback improves perceived loading; it does not eliminate API latency.

## 3. Sequential request waterfall after institution selection

Observed production browser sequence:

```text
HTML → browser JavaScript → institution list
→ user selects institution → institution/role configuration
→ academic options → usable details form
```

| Interaction | Automated form-ready sequence | Configuration API | Academic options API |
| --- | ---: | ---: | ---: |
| Select institution as Student | 6,533 ms | 867 ms | 4,564 ms |
| Switch to Faculty | 4,559 ms | 1,477 ms | 2,931 ms |
| Switch to HOD | 3,896 ms | 903 ms | 2,905 ms |
| Switch to DAPU | 1,090 ms | 998 ms | Not requested |
| Switch back to Student | 3,587 ms | 831 ms | 2,655 ms |

The interaction measurements include automated dropdown actions and rendering, not just backend time. The first selection includes opening/closing the list to identify its first choice. Reduced motion excludes the normal transition durations; normal-motion results may differ.

The configuration request occurs in `InstitutionPicker` before the Student/Staff form mounts. The mounted form then fetches academic options. Each role change clears the parent institution configuration and changes form/stage keys, removing the previous form. Consequently the same institution's academic data is fetched again. An entered synthetic first name was lost on switching roles.

**Highest-value recommendation:** implement the existing browser-cache TODO: reuse institution configuration and all role domains by institution ID, plus academic options with suitable institution/configuration keys. Preserve appropriate shared form fields separately. Keep current server domain/approval/feature checks at signup submission and verification. A 30-minute display cache must not become authorization.

The browser cache needs defined navigation lifetime: component state alone does not survive unmounting.

## 4. The database executes quickly; calls are slow end to end

| SELECT | Returned rows | PostgreSQL execution |
| --- | ---: | ---: |
| Approved active institution list | 1 | 0.058 ms |
| Selected institution | 1 | 0.036 ms |
| Selected institution's role domains | 4 | 0.033 ms |
| Colleges | 4 | 0.260 ms |
| Departments | 5 | 0.321 ms |
| Programmes | 3 | 0.140 ms |

Planning time was also small: approximately 0.07–3.30 ms. These timings exclude network travel, connection startup, pool waiting, framework/module loading, and application scheduling. They do not imply that Prisma's query-event duration equals PostgreSQL CPU time.

The small tables do not justify speculative index changes. The current primary delays are the number of remote round trips and cold setup, rather than rows scanned or JavaScript filtering.

`getStudentSignupOptions()` checks the Core institution/domain first, then `getSignupOptions()` awaits colleges, departments, and programmes sequentially. The institution lookup includes role domains, requiring related-record loading in addition to the institution row. Both Supabase databases are remote; their configured pooler hosts are in different EU regions.

**Recommendations:**

1. Cache the public institution list on the server with explicit expiration/invalidation.
2. Cache academic choice data per institution after its ownership/scope is correctly defined, keeping authoritative permission checks fresh.
3. Measure consolidating related reads and/or concurrent academic reads. The E-Learning runtime defaults to two pooled connections, so three concurrent queries are not guaranteed to execute simultaneously. Do not promise a threefold improvement from `Promise.all`.
4. Keep deployed compute near the databases and reuse existing Prisma pools. Do not remove transaction-pooler settings or inflate connection counts blindly.
5. Consider separating public controller error/JSON helpers from session-specific imports. `controller-helpers.ts` currently imports the full auth configuration even for public routes; this is a cold-import optimization candidate, not proof that these public routes query a session.

## 5. Development bundles and duplicate requests

| Initial scripts | Development desktop | Production desktop/mobile |
| --- | ---: | ---: |
| Requests | 17 | 12 |
| Transferred bytes | About 1,024 KiB | About 231 KiB |
| Decoded script bytes | About 5,160 KiB | About 725 KiB |

Development includes React/Next development tooling and larger unminified modules. Its two observed loads requested session/providers twice each; production requested each once. This is consistent with development effect replay, not evidence of an infinite signup effect loop. The institution list had one completed page request, not 1,000 requests.

Both signup forms and animation-related components are imported eagerly. Lazy-loading the unused staff/student branch is a reasonable secondary optimization to measure. The largest production chunks also include framework/runtime code: do not attribute all 725 KiB to signup or Framer Motion without package attribution.

Production desktop's second load and the mobile load had no long tasks in this sample. Reducing bundle/hydration cost can help, but the multi-second configuration/options waterfall is the stronger measured problem.

## 6. Cold desktop image affects visual completion

The first production desktop image optimizer request took **3,012 ms**, while subsequent image requests were tens of milliseconds. Desktop LCP was **3,864 ms** initially versus **540 ms** on the next load. Mobile, where the decorative panel is hidden, had LCP **288 ms** and did not request the large panel image.

`AuthVisualPanel` uses a lazy Next Image for a large desktop decorative panel. Investigate pre-optimized image variants and appropriate desktop loading priority if deployed measurements reproduce the delay; preserve the current mobile behavior. The local cold image result alone does not prove equivalent Vercel image-CDN latency.

## 7. Findings that are not the cause

- The pagination loop stops when `hasMore` is false. With one returned institution it makes one completed list request.
- React state setters supplied as `onChange`/`onLoadingChange` are stable references. Calling them is not an effect dependency change.
- No network failures or uncaught browser errors were observed. The audit did not check every backend status through a dedicated response-status collector; form readiness did establish success of the signup choice requests.
- Layout shifts were small in this lab sample: desktop CLS 0–0.0056; mobile 0.0184. Animation measurements were reduced-motion measurements, not proof that every normal-motion interaction is optimal.
- A configuration `console.log(data)` exists in `InstitutionPicker`. It is not a plausible explanation for these database/network timings and was left unchanged.

## Priority and existing TODOs

1. **High:** [browser configuration/options cache and form preservation](../../../todo/signup-browser-cache-and-errors.md).
2. **High:** [institution list server cache and invalidation](../../../todo/institution-list-caching.md).
3. **High:** reduce/consolidate sequential academic reads; measure before/after with current pools.
4. **Medium:** replace the null signup fallback and reduce the client-rendering boundary.
5. **Medium:** inspect the cold desktop image path and lazy-load unused form code where useful.
6. **Separate prerequisites:** [academic institution ownership](../../../todo/assign-academic-institution-ownership.md) and [dynamic signup scope](../../../todo/dynamic-signup-scope.md) remain setup/design work. Successful GETs and visible forms do not prove that an unowned Faculty/HOD department can complete signup.

No source behavior was changed by this audit. This report and sanitized measurements are the only repository additions. OTP issuance/verification, email delivery, live Google OAuth, deployment latency, and real-user Web Vitals were not exercised.
