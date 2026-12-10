import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    // These need a MongoDB and have their own config (npm run test:db)
    exclude: [...configDefaults.exclude, "db-tests/**"],
    moduleNameMapper: {
      "^(\\.{1,2}/.*)\\.js$": "$1",
    },
  },
});
