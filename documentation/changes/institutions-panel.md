# Institution panel rebuild

Reorganized the client panel without changing admin API contracts or database records. The feature now separates API access, response/update types, request and mutation state, and display components.

The management hook handles debounced search, aborts stale requests, exposes explicit loading/error/retry states, resets pagination on search, and prevents duplicate mutations. The editor uses separate detail and domain forms and reads normalized domains from the server response. The UI uses the shared Dropdown, responsive cards, dark-mode classes, keyboard tabs, and a native modal dialog.

The E-learning enabled flag remains a display value; this change does not introduce a new backend action or readiness toggle. Administrator approval/update and their cache invalidation continue through the existing endpoints.

## Changed source files

- [src/features/institutions/institution-management/api.ts](../../src/features/institutions/institution-management/api.ts)
- [src/features/institutions/institution-management/components/ApprovedInstitutions.tsx](../../src/features/institutions/institution-management/components/ApprovedInstitutions.tsx)
- [src/features/institutions/institution-management/components/InstitutionDiscovery.tsx](../../src/features/institutions/institution-management/components/InstitutionDiscovery.tsx)
- [src/features/institutions/institution-management/components/InstitutionEditor.tsx](../../src/features/institutions/institution-management/components/InstitutionEditor.tsx)
- [src/features/institutions/institution-management/components/InstitutionStats.tsx](../../src/features/institutions/institution-management/components/InstitutionStats.tsx)
- [src/features/institutions/institution-management/components/InstitutionsPanel.tsx](../../src/features/institutions/institution-management/components/InstitutionsPanel.tsx)
- [src/features/institutions/institution-management/components/styles.ts](../../src/features/institutions/institution-management/components/styles.ts)
- [src/features/institutions/institution-management/hooks/useInstitutionManagement.ts](../../src/features/institutions/institution-management/hooks/useInstitutionManagement.ts)
- [src/features/institutions/institution-management/types.ts](../../src/features/institutions/institution-management/types.ts)

[Complete task diff](institutions-panel.diff). The patch compares the panel with its working-tree content before this task, preserving prior uncommitted work. These review files are additional artifacts excluded from the patch itself.

## Validation

- TypeScript type checking passed.
- Targeted ESLint passed.
- Architecture checks passed with no violations, unresolved imports or cycles.
- 11 existing admin/navigation/cache regression tests passed.
- 10 isolated Chrome interaction checks passed using mocked APIs: initial loading, pagination/search reset, stale responses, errors/retry, role-domain save and reset, detail validation/save, status updates, keyboard tabs/minimum discovery length, and directory approval/domain guards.
- Browser tests performed no database writes.
