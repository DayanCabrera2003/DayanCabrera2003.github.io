import { Page } from '@playwright/test';

/**
 * El servidor de pruebas no tiene los scripts de BotID (los sirve Vercel en cada proyecto). Esto
 * responde un script mínimo en su ruta que entrega un resultado de desafío falso, como haría el
 * real, para que el fetch envuelto de ./ask siga su curso. Además prueba de verdad la política
 * "default" de Trusted Types: el script se carga asignando su URL a script.src.
 */
export async function stubBotId(page: Page): Promise<void> {
  await page.route(/\/149e9513-01fa-4fb0-aad4-566afd725d1b\//, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: "window.V_C.push({ b: 1, v: 'e2e', e: 'e2e', d: 0 });",
    }),
  );
}
