import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  // Un solo worker: una sola instancia de navegador, por la memoria limitada de la máquina de
  // desarrollo. El sitio es chico, así que no hace falta paralelizar.
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4300' },
  webServer: {
    command: 'node e2e/static-server.mjs dist/portfolio/browser 4300',
    url: 'http://127.0.0.1:4300/',
    reuseExistingServer: false,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
