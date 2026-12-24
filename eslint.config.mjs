import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Flat-config equivalent of the old `.eslintrc.json` ({ "extends": "next/core-web-vitals" }).
// `next lint` was removed in Next.js 16, so linting now runs through the ESLint CLI.
export default defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);
