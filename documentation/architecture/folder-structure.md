# Folder ownership

| Directory | Actual responsibility |
|---|---|
| src/app | Next route adapters, API contracts, boundaries, root providers and CSS |
| src/features/auth | Login, signup, password-reset views and shared auth UI |
| src/features/workspace | Student/faculty hub implementations and shared navbar |
| src/features/e-learning | Student/faculty/HOD/DAPU experiences and academic shared components |
| src/features/marketplace | Customer, vendor, business, deliverer and admin experiences |
| src/features/productivity-layer | Existing workspace, tasks, habits, schedule, analytics and assistant UI |
| src/features/institutions | Institution management UI composed by platform administration |
| src/features/admin | Platform domain navigation and admin experiences |
| src/components | Application-wide dropdown, title, theme, scrolling and voice components |
| src/services | Production business operations, policies and transaction orchestration |
| src/lib/database | Configured Core and academic Prisma clients and availability handling |
| src/lib/http, payments, storage | Configured integrations and storage adapters |
| src/config | Dashboard destinations and legacy URL compatibility |
| src/types | Existing shared contracts and declaration augmentation |
| dev/tests | Existing test suites and new routing regressions |
| dev/scripts | Generation, verification, migration, maintenance and benchmark commands |
| dev/tools/local | Guarded local database tools and Docker configuration |
| dev/seed | Local development fixtures and seeding |
| documentation | Current guidance, detailed reference documents and audit evidence |

No empty architectural directories were created. Services with substantial query orchestration retain their existing database operations; a new repository wrapper was not introduced for each query. Existing productivity repository functions retain user-locked transaction client arguments and ownership validation.
