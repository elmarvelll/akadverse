# TODO: Replace hardcoded academic signup scope

Replace `SIGNUP_SCOPE` in `src/services/e-learning/student-management/signup-academics.service.ts` with institution-specific configuration stored in the database.

- [ ] Remove hardcoded college, department, programme codes, and signup levels.
- [ ] Define whether an institution allows all its academic options or only an explicitly configured selection; distinguish this from an empty selection that allows none.
- [ ] Load signup options for the selected institution, keeping each institution's academic data separate.
- [ ] Apply the same current database rules when validating submitted academic selections, including signup verification; browser dropdowns must not be the only validation.
- [ ] Preserve existing signup availability during migration by explicitly migrating the current restrictions to the existing institution's configuration.
- [ ] Keep academic signup availability subject to `Institution.elearningEnabled` and existing institution approval/active checks.
- [ ] Add admin controls for managing signup scope when the admin configuration work is undertaken.
- [ ] Verify allowed and disallowed selections, configuration changes during signup, and rejection of academic IDs belonging to another institution.

Implementation is deferred. This TODO does not change current signup behavior.
