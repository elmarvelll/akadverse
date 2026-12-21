> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../../../README.md) and dated audit evidence for current paths and verification.

# Covenant student membership migration — 15 December 2026

Executed on the configured live Core database following the owner's explicit authorization to link existing Covenant students and restore their e-learning access.

- Institution: Covenant University (`cmxlw966f0000vctg96vywj3e`).
- Operation timestamp: `2026-12-15T09:55:34.225Z`.
- Reviewed candidates: 21 existing accounts with stored role `student`, exact email domain `stu.cu.edu.ng`, and an existing academic student profile.
- All 21 lacked institutional membership. No conflicting membership or academic profile owner was found. Covenant was active and approved; no institution held the existing-workspace marker.
- Created 21 active `InstitutionMembership` rows with the existing Covenant institution ID and requested role `student`.
- Set their membership verification timestamps as an owner-authorized grandfathering of these existing academic accounts. No new OTP verification occurred; this timestamp does not represent a newly performed mailbox challenge.
- Assigned Covenant's `legacyWorkspaceKey` to `existing-academic-workspace` in the same serializable Core transaction. Candidate/ownership conditions were rechecked before writes; duplicates were not silently skipped.
- Two student accounts outside Covenant's student domain were excluded.

## Verification

All 21 stored memberships passed the actual `assertLegacyAcademicMembership` guard after commit, including the previously discussed owner account. User IDs/emails/roles/admin flags/update timestamps and academic profile identifiers/owners/update timestamps matched their pre-operation fingerprints. No User/password writes, staff-role changes, academic writes, schema migrations, email delivery, registrations or test-user creation were performed.

This operation links account membership and enables the existing legacy-workspace gate. It does not assign ownership across the academic graph, activate the new scoped-workspace client, or complete multi-university/AI isolation. Academic profile `institutionId` values were deliberately preserved; a graph ownership backfill is separate work.

## Reversal planning

Do not execute reversal automatically. With separate owner authorization, identify only the 21 newly created memberships by Covenant institution ID, requested role `student`, and the exact operation `createdAt` timestamp above. Reconfirm the expected count and check for subsequent legitimate changes before deleting/revoking any memberships. Restore the institution's previous legacy marker (`null`) only after reviewing the resulting loss of academic access. Do not delete users or academic records. No credential-bearing or student-roster backup was exported.
