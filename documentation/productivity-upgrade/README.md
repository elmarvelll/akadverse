> Relocated reference document. Historical status statements may predate the refactor. Use [the current architecture index](../README.md) and dated audit evidence for current paths and verification.

# Student portal and productivity upgrade

Start with [the implementation report](implementation-report.md). For hands-on verification, use [the 49-case acceptance guide](manual-acceptance.md), beginning at `/studashboard` with **A01**, then the critical event/task cases **D01–F07**.

- [Audit before implementation](audit.md)
- [Implementation and architecture](implementation-report.md)
- [Categorized file changes](files.md)
- [Test commands, outcomes and limits](verification.md)
- [Manual acceptance checklist](manual-acceptance.md)

The broader upgrade is local source work, not a new production deployment. Browser screenshots under `screenshots/` use isolated local fixtures. Database and HTTP checks use temporary local accounts and clean them up; no production test records are created.
