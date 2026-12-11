import { defineConfig, devices } from "@playwright/test";

const viewports = [
  { name: "1366x768", width: 1366, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

export default defineConfig({
  testDir: "./test/e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "line",
  use: {
    baseURL: "http://127.0.0.1:8097",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node server/index.mjs --port 8097",
    url: "http://127.0.0.1:8097/api/health",
    reuseExistingServer: false,
    timeout: 15_000,
  },
  projects: viewports.flatMap((viewport) => [
    {
      name: `chrome-${viewport.name}`,
      use: { ...devices["Desktop Chrome"], channel: "chrome", viewport },
    },
    {
      name: `edge-${viewport.name}`,
      use: { ...devices["Desktop Edge"], channel: "msedge", viewport },
    },
  ]),
});
