import { defineConfig } from "@playwright/test"
import { existsSync } from "node:fs"
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const baseURL = "http://127.0.0.1:5173"
export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 1440, height: 960 },
    launchOptions: { executablePath: [chrome, edge].find((p) => existsSync(p)) },
  },
  webServer: { command: "npm run dev", url: baseURL, reuseExistingServer: true },
})
