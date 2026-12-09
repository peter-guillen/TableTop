import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
  },
  server: {
    proxy: {
      "/api": {
        // The browser tests in e2e/ set API_PORT to reach their own server
        target: `http://localhost:${process.env.API_PORT || 1234}`,
        changeOrigin: true,
        secure: false,
      },
    },
  },
  // Vitest (npm test)
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    // Requests are relative in the app, but Node's fetch needs a full URL.
    // Tests stub fetch, so nothing is ever sent to this address
    env: { VITE_API_URL: "http://localhost" },
  },
});
