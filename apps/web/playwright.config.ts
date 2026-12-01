import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  use: { baseURL: "http://127.0.0.1:3100", trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],
  webServer: [
    {
      command: "pnpm --filter @nodesweep/api start",
      cwd: "../..",
      url: "http://127.0.0.1:3101/projects",
      env: { PORT: "3101", HOST: "127.0.0.1", DATABASE_FILE: ":memory:" },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "pnpm dev --port 3100",
      url: "http://127.0.0.1:3100",
      env: { API_URL: "http://127.0.0.1:3101" },
      reuseExistingServer: false,
      timeout: 90_000,
    },
  ],
});
