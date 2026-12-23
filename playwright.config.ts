import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  timeout: 90000,
  use: {
    channel: "chrome",
    baseURL: process.env.DEMO_URL || "http://127.0.0.1:5191/velorent-demo/",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  },
});
