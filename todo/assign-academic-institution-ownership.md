# Institution ownership: catalog completed; wider provisioning pending

Completed 2026-12-20 in the development/test academic database `yjtblojsawyrvulbpgma`.

- [x] Review existing catalog against the seed and its parent links; prepare explicit record-ID mapping to Covenant University (`cmxs5altn0000ujud6ujbkka5`).
- [x] Assign all 4 reviewed colleges and 5 reviewed departments; department ownership matches the parent college.
- [x] Assign all 3 reviewed programmes; programme ownership matches the parent department.
- [x] Apply transactionally, checking the exact inventory and refusing existing ownership or changed records.
- [x] Create the required academic workspace reference with `isReady: false`; preserve accounts and institution feature flags.
- [x] Verify updated row counts and parent relationships inside the committed transaction.
- [ ] Complete wider academic provisioning (sessions, semesters, courses and any other applicable records) with an explicit reviewed mapping. Catalog ownership alone does not make the workspace ready.
- [ ] Verify the full Faculty signup workflow as part of completing institutional provisioning; no accounts were created by this operation. (There is no HOD sign-up to verify: `roles-and-onboarding.md` removes it, and DAPU appoints HODs. That plan also replaces the rest of this provisioning with repeating onboarding.)

The record-by-record ownership receipt was removed in the Dec 2026 docs clean-up; it is in Git history under `documentation/changes/academic-catalog-ownership-2026-12-20.json`.
