# Institution E-Learning availability

`Institution.elearningEnabled` is the runtime feature switch. It is a non-null Boolean with a default of `false`, independent of institution approval.

- `true`: verified active members may pass the E-Learning availability gate, subject to active/approved institution status, matching roles, and existing academic resource authorization.
- `false`: academic membership guards reject access. Signup configuration reports `academicAvailable: false`, so academic options and profile creation remain unavailable while ordinary account signup may continue.

`registrationInstitution()` and `requireAcademicMembership()` read current Core database state, without caching this permission in a session. Changing the flag is observed on subsequent guarded requests. It does not cancel a request already in progress.

The admin toggle is deferred. For now the field can be changed on the institution row through database administration. Existing approval and edit endpoints do not accept feature enablement from request bodies. Approving an institution does not enable E-Learning automatically.

Migration `20261219130000_institution_elearning_flag` initializes the existing reviewed academic institution to enabled, preserving its previous availability. All other institutions and new rows default to disabled. It preserves accounts, memberships, and academic data. Applied and verified on the development/test Core database on 2026-12-19: Covenant University remains enabled. Production was not modified.

`legacyWorkspaceKey` and its constant have been removed from current code and schema. Migration `20261219140000_remove_legacy_workspace_key` drops the historical column without changing feature flags or institution data. The removal was applied and verified on the development/test Core database on 2026-12-19; production was not modified. Applied historical migrations still reference the column to preserve reproducible migration history. Maintenance scripts now require an explicit institution ID; see [reviewed backfills](reviewed-backfills.md).

Feature enablement does not provision an institution's academic dataset or complete multi-tenant isolation. Additional institutions should remain disabled until their academic setup and isolation are verified; the flag is an availability control, not a replacement for institution-scoped data authorization.

Verification covers default-off approvals (including attempted enablement through approval input), independent institutions, enabling and disabling without a workspace key, immediate revocation, membership/role/suspension checks, and migration behavior on disposable PostgreSQL.
