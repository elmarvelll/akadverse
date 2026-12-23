# Reviewed institution backfills

Both maintenance scripts require an explicit existing institution ID. Neither chooses an institution by name, domain, or workspace key. Both default to dry-run; apply remains restricted to local databases with explicit review confirmation. Do not run database-backed tests against shared or production databases.

## Membership backfill

Prepare a private JSON array of reviewed user IDs. Select an existing, approved, active institution whose default and role-specific email domains are already configured.

```sh
node --import tsx scripts/backfills/backfill-institutions.ts --institution-id=<institution-id> --manifest=/path/to/reviewed-user-ids.json
```

After reviewing the dry-run, local apply adds these flags:

```text
--apply --confirm-membership-review
```

The script checks current configured email domains, academic profiles, and existing memberships. It refuses mismatched or inactive memberships, profiles owned by another institution, missing identities, duplicate IDs, and changes detected before writing. It never creates institutions, modifies passwords, rewrites domains, transfers memberships, or changes `elearningEnabled`. Repeating an approved backfill is idempotent.

## Academic ownership backfill

Prepare the existing reviewed academic graph manifest with its explicit `institutionId`.

```sh
node --import tsx scripts/backfills/backfill-academic-ownership.ts --institution-id=<same-institution-id-as-manifest> --manifest=/path/to/reviewed-academic-records.json
```

Local apply additionally requires `--apply --confirm-ownership-review`. The CLI ID must exactly match the manifest. Existing graph validation and verified-membership checks remain mandatory. This operation does not enable E-Learning.

The old workspace column is unnecessary because the selected ID identifies the institution directly; `elearningEnabled` separately controls runtime feature availability.
