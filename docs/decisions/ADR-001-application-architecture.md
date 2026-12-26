# ADR-001: Modular monolith

Status: accepted (Dec 2026).

Keep one Next.js app. UI lives under `src/features`, by module and role; business logic lives under `src/services`. The Python Productivity Assistant stays a separate deployment. Don't add repository wrappers for single queries or empty architectural layers.
