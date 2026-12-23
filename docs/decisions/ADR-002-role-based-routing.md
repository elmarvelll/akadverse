# ADR-002: Role-based routes

Status: accepted (Dec 2026).

Each role has a canonical home: `/student/dashboard`, `/faculty/dashboard`, and `/<role>/e-learning` for the E-Learning portals. Platform admin lives at `/super-admin/`. Old URLs redirect with 307, keeping identifiers and query strings. API, webhook, OAuth callback and cron URLs never change. Business and vendor IDs stay in their URLs rather than guessing which business a user means. Dean and VC portals are not supported.
