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

## Academic ownership

The reviewed manifest backfill was replaced by `npm run elearning:ownership`, which works out the school of every academic, AI and Buddy record from the records' links and their users' memberships, writes nothing in an uncertain group, and saves an undo file. See [Filling in each record's school](../../../deployment.md#filling-in-each-records-school). It doesn't enable E-Learning: a workspace it creates with `--workspace` starts as not ready, and `elearningEnabled` separately controls whether the feature is available.
