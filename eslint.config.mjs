import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // public/ is copied verbatim into the export, the same as out/ and .next/.
  // It holds shipped assets, not source: the orbit preview bundles a vendored
  // three.js whose minified output is unreadable and meaningless to lint.
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts"]),
]);
