import { defineConfig } from "vitest/config";

// Tests that use a real MongoDB (ROADMAP item 18): npm run test:db
export default defineConfig({
  test: {
    environment: "node",
    include: ["db-tests/**/*.db.test.js"],
    // Every file uses the same database, so they run one after another
    fileParallelism: false,
    env: { JWT_SECRET: "db-test-jwt-secret", PEPPER: "db-test-pepper" },
  },
});
