# Development tooling

Tests: tests/. Scripts: scripts/. Local Docker/database guards: tools/local/. Seeds: seed/. These paths are invoked through the root package scripts. Generation scripts are required during deployment builds; production runtime must not import this directory.

Read ../documentation/developers/getting-started.md and ../documentation/testing/running-tests.md before any database-changing command. Tests require isolated localhost targets. Never use shared staging data for fixtures.
