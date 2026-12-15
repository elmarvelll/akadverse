import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", {
        selector: "JSXOpeningElement[name.name='select']",
        message: "Use <Dropdown> from @/app/components/dropdown instead of the browser's <select>.",
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The standalone app has its own ESLint config; checkpoints are historical copies.
    "schedule-manager/**",
    "checkpoints/**",
    ".local/**",
    ".local-development/**",
    ".elearning-reset/**",
    "akadverse-productivity-ai/.venv/**",
    // Prisma-generated clients (src/generated is git-ignored and rebuilt by `prisma generate`) — not our code.
    "src/generated/**",
  ]),
]);

export default eslintConfig;
