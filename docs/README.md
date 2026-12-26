# AkadVerse documentation

| Read | For |
|---|---|
| [Setup](setup.md) | Running the app locally: requirements, environment variables, databases, demo data, troubleshooting |
| [Architecture](architecture.md) | How the code is organised, routes, authentication, databases, multi-institution isolation, adding a feature |
| [Deployment](deployment.md) | Vercel environments, schema changes, environment variables, rollback |
| [Testing](testing.md) | Unit, database and end-to-end tests: where they live and how to run them |
| [Security](security.md) | Access rules, secrets, open issues |
| [Decisions](decisions/README.md) | Architecture decisions that still apply |
| [API](api/README.md) | Endpoint inventory and OpenAPI subset |

## Features

- [Authentication](features/authentication.md), [Institutions](features/institutions.md), [Workspaces](features/workspace.md)
- [E-Learning](features/e-learning/README.md): the full specification is [spec.md](features/e-learning/spec.md). Code comments citing "AGENTS.md §N" mean this file's §N
- [Study Zone](features/study-zone/README.md)
- [Marketplace](features/marketplace/README.md), including the [payment lifecycle](features/marketplace/systems/payment-lifecycle.md)
- [Productivity Layer](features/productivity-layer/current-implementation.md)
- [Admin](features/admin/README.md)

Changes are recorded in [CHANGELOG.md](../CHANGELOG.md). Planned work is in [`todo/`](../todo).
