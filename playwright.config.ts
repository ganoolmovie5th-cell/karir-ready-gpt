import { defineConfig } from "@playwright/test";
const local = process.env.PW_LOCAL_STACK === "1";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  retries: 0,
  forbidOnly: true,
  timeout: 60000,
  expect: { timeout: 9000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:3210",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
  },
  webServer: local
    ? {
        command: "npm run start -- -H 127.0.0.1 -p 3210",
        url: "http://127.0.0.1:3210",
        reuseExistingServer: false,
        timeout: 90000,
      }
    : undefined,
  projects: [
    { name: "contracts", testMatch: /contracts\.spec\.ts/ },
    ...[1440, 768, 390].map((width) => ({
      name: "chromium-" + width,
      testMatch:
        width === 1440 ? /(public|journey)\.spec\.ts/ : /public\.spec\.ts/,
      use: { viewport: { width, height: 900 }, hasTouch: width < 1000 },
    })),
  ],
});
