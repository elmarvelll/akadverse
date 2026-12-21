# Cleanup decisions

No questionable source, historical migration, backup, standalone application or dataset was permanently removed. Files removed from old paths have verified destinations in the migration map. The original developer-deleted routes remain deleted. No packages were uninstalled based only on a static reference search.

Exact duplicate candidates are listed in duplicate-code-report.md; large/uncertain files in unused-files-report.md. Empty marker files and duplicate screenshots need owner review before deletion. MySQL migration backups and the original schedule-manager exporter are retained. Original ignored local artifacts and environment files were not moved into production code.

Source snapshot secret scanning found no leaks; historical incident documentation remains an outstanding independent review topic. No history rewrite or credential rotation was executed. Measured space savings from destructive cleanup: zero.
