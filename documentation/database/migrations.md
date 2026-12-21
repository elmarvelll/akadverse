# Migration safety

Use existing npm commands and schema-specific tooling. Generation and validation do not migrate data. Migration deployment, schema push, seed and reset do. Never apply destructive commands to unknown/staging targets; staging may share production. Tests must set TEST_DATABASE_URL and TEST_ELEARNING_DATABASE_URL explicitly to disposable local databases.

The refactor leaves model definitions, migration SQL and schema composition semantics intact. Historical MySQL backup migrations remain pending owner review. The separate marketplace test setup requires a loopback database ending in _test and must be run after Core setup; it is not a production deployment command.
