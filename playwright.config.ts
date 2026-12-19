import { defineConfig, devices } from "@playwright/test";

// Pruebas de flujos principales. Requieren una base de datos y un .env.local configurados.
// Instala los navegadores una vez con: pnpm exec playwright install chromium
export default defineConfig({
  testDir: "pruebas/e2e",
  fullyParallel: true,
  retries: 0,
  use: {
    baseURL: "http://localhost:3000",
    locale: "es-CO",
    trace: "on-first-retry",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
    { name: "movil", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
