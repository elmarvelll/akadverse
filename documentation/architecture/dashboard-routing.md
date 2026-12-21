# Dashboard routing

| Role/interface | Canonical route |
|---|---|
| Student hub | /student/dashboard |
| Faculty hub | /faculty/dashboard |
| Student academic portal | /student/e-learning |
| Faculty academic portal | /faculty/e-learning |
| HOD portal | /hod/e-learning |
| DAPU portal | /dapu/e-learning |
| Admin-role placeholder | /admin/dashboard |
| isAdmin domain overview | /admin/overview |
| Customer marketplace | /student/marketplace |
| Business workspace | /marketplace/business/[id] |
| Vendor workspace | /marketplace/vendor-dashboard/[id] |
| Deliverer workspace | /marketplace/deliverer |
| Productivity workspace | /student/productivity-layer |

Student, faculty, HOD, DAPU and admin entry URLs redirect to their home. /dashboard delegates through the authenticated root dispatcher. Vendor/business identifiers are retained rather than inventing a new global marketplace role or guessing which business to select.

Legacy /e-learning/<role>/dashboard URLs and nested academic routes redirect through src/config/legacy-routes.config.ts. Old studashboard routes redirect to the matching customer or marketplace-role workspace. Temporary 307 redirects preserve methods, dynamic path values and queries. All externally consumed API, webhook, OAuth callback and cron paths remain unchanged.

Each role's academic route subtree retains the common server-authenticated shell and loading/error boundaries. The admin management shell is isolated in a route group so it does not newly wrap the unrelated admin-role placeholder. Marketplace role and customer layouts each mount the existing notification provider once for their active subtree. Navigating between those subtrees may remount that provider; no two providers are nested.

Dean/VC placeholder pages were already deleted by the developer before this task. Their unsupported destinations are recorded rather than recreating UI. Navigation is not authorization; backend guards remain authoritative.

The student academic overview uses an (overview) route group so its dashboard-specific skeleton does not become the loading fallback for unrelated academic pages. The shared academic loading boundary remains at the parent.
