import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    // `npm run build` compiles tests into dist/ too; never run those copies.
    exclude: ["node_modules/**", "dist/**"],
    // auth.token.ts throws at import time without a secret; this value is for tests only.
    env: { JWT_SECRET: "test-secret" },
  },
});
