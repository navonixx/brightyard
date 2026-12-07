import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests for the public site. By default they run against a production server started on
 * port 3100 (npm run build first). Set E2E_BASE_URL to test another server instead.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 4,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
  use: { baseURL, trace: "off", screenshot: "only-on-failure" },
  // The test server never touches real services: an empty DATABASE_URL selects the local embedded
  // database (./.data/pglite), and empty Telegram/Gmail settings switch notifications and email off.
  // Test sign-ups therefore never reach the live database or anyone's inbox.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: "npx next start -p 3100 -H 127.0.0.1",
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
        env: { DATABASE_URL: "", TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "", GMAIL_USER: "", GMAIL_APP_PASSWORD: "" },
      },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
