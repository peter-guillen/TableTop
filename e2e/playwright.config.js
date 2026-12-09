import { defineConfig, devices } from "@playwright/test";

// Browser tests for the whole app (ROADMAP item 24). Each run starts its own
// server and client on ports of their own, so a dev stack on 1234 and 5173
// can keep running
export default defineConfig({
  testDir: "./tests",
  globalSetup: "./global-setup.js",
  // A test.only left in by mistake fails CI
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"]],
  use: {
    baseURL: "http://localhost:5190",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // The installed Chrome, so there is no browser to download
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
  webServer: [
    {
      command: "node server.js",
      cwd: "../server",
      url: "http://localhost:1290/api/health",
      // Never test against a server that was already running
      reuseExistingServer: false,
      // These win over server/.env. The database is written out here and in
      // global-setup.js, with no override: setup empties it on every run
      env: {
        NODE_ENV: "development",
        PORT: "1290",
        MONGODB_URI: "mongodb://127.0.0.1:27017/rpghub_e2e",
        CLIENT_URL: "http://localhost:5190",
        JWT_SECRET: "e2e-jwt-secret",
        PEPPER: "e2e-pepper",
        NETLIFY_PROXY_SECRET: "",
      },
    },
    {
      command: "npm run dev -- --port 5190 --strictPort",
      cwd: "../client",
      url: "http://localhost:5190",
      reuseExistingServer: false,
      // An empty VITE_API_URL wins over client/.env, so requests always go
      // through the proxy to the test server
      env: { API_PORT: "1290", VITE_API_URL: "" },
    },
  ],
});
