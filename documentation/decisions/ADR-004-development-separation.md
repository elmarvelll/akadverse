# Development tooling

Status: implemented in working tree, pending final review.

Move tests/scripts/seeds/local tools to dev and update consumers. Build-time generators remain included in deployment source but excluded from runtime tracing. Optional dev-login/local-storage adapters stay guarded runtime dependencies; importing dev code at runtime is prohibited.
