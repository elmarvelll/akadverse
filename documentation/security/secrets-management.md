# Secrets and sensitive artifacts

Ignored .env files, local browser sessions, backups, .next output and deployment metadata are not engineering documentation. Existing incident reports under this directory remain historical evidence requiring owner review. Never print provider values or copy production credentials into fixtures.

The source inventory includes environment-variable names and source paths, not secret environment values. Browser artifact scanning remains in CI. A missing local Gitleaks binary is a verification limitation; relocation and artifact scanning do not replace a full history secret scan. No secret rotation or history rewrite is part of this change.
