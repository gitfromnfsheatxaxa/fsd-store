import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    // Not ours to lint. `.gitignore` already excludes all of these, but ESLint's flat config
    // does not read it, so without this the PocketBase-generated type declarations alone
    // contribute ~1,250 errors — burying the handful that are actually in our source and making
    // `npm run lint` useless as a signal.
    "pb_data/**",
    "pocketbase_data/**",
    "pb_migrations/**",
    "scripts/**",
    "seed-data.js",
  ]),
]);

export default eslintConfig;
