# Database architecture

prisma/schema.prisma defines Core/public models. dev/scripts/generate-core-prisma.mjs composes the runtime union with prisma/marketplace-runtime/extensions.prisma and generates @prisma/client. Never migrate or db push the generated union. Marketplace migration definitions have their own schema input under prisma/marketplace-schema.

prisma/elearning/schema.prisma generates src/generated/prisma-elearning. src/lib/database/elearning.ts loads it natively; next.config.ts explicitly includes the native runtime and query engine. Keep generator output and tracing configuration aligned. Academic SQL extensions require pgvector. Constraints and ownership patches are part of disposable academic setup.

Core User.id references academic profiles at application level across databases. No cross-database FK or transaction is introduced. Existing migration history and prisma/migrations.mysql.bak are retained. No production schema mutation was executed.
