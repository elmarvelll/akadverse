# Cleanup candidates

No file is confirmed removable solely from static imports. Route entry points, scripts, assets, migrations and external callbacks may have no inbound imports.

| Path | Bytes | Classification | Risk / recommendation |
|---|---:|---|---|
| `src/lib/resources/Engineering-Technology-CCMAS-2023-FINAL.pdf` | 10389932 | production | Retain; inspect runtime/deployment consumers before removal |
| `src/lib/resources/Engineering-CCMAS.pdf` | 9831206 | production | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/inventory.json` | 3849557 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `src/lib/resources/ccmas/Engineering-CCMAS-2023.json` | 3533216 | production | Retain; inspect runtime/deployment consumers before removal |
| `src/lib/resources/ccmas/Engineering-CCMAS.json` | 3080521 | production | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Loding_by_Alin_on_Dribbble.gif` | 1003878 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `src/app/components/auth/auth-panel.jpg` | 910048 | production | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/ui-student.md` | 543141 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `package-lock.json` | 396588 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/marketplace/integration/SOURCE_INVENTORY.json` | 272873 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/service-revision-questions.md` | 219265 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/package-lock.json` | 212606 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/infrastructure.md` | 201888 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/service-student.md` | 154410 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/ui-shared.md` | 150269 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/service-learning-ai.md` | 150130 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/app/pages/student/productivity/screens.tsx` | 138936 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Screenshot_2026-10-29_14562244.png` | 130125 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/ui-dapu.md` | 116858 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/app/pages/student/ScheduleManager.tsx` | 105449 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/database-dictionary.md` | 102665 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Screenshot_2026-10-29_141446.png` | 98906 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Screenshot_2026-10-29_141901555.png` | 98533 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Screenshot_2026-10-29_14153455.png` | 98110 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/security/gitleaks-findings-2026-12-13.json` | 93526 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `src/app/studashboard/productivity-layer/_components/styles.css` | 93369 | production | Retain; inspect runtime/deployment consumers before removal |
| `prisma/schema.prisma` | 89017 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/api.md` | 87988 | documentation | Retain; inspect runtime/deployment consumers before removal |
| `schedule-manager/figma-reference/src/imports/Untitled.tsx` | 85881 | tooling/asset/independent | Retain; inspect runtime/deployment consumers before removal |
| `docs/elearning/inspection/functions/service-hod.md` | 78264 | documentation | Retain; inspect runtime/deployment consumers before removal |

Historical migration backups and standalone schedule-manager remain pending review. Space savings from removal: not claimed.
