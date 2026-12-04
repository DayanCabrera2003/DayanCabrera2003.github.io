import { expect, test } from '@playwright/test';

// Páginas estáticas sueltas: la 404, la trampa y la tarjeta de curl. Vercel las sirve según
// vercel.json (lo vigila scripts/vercel-routes.spec.ts); aquí se pide cada archivo directo.

for (const path of ['/404.html', '/trap.html']) {
  test(`${path} carga sin violaciones de CSP y muestra la ruta pedida como texto`, async ({ page }) => {
    const violations: string[] = [];
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        console.error(`csp-violation ${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    page.on('console', (message) => {
      if (message.type() === 'error') violations.push(message.text());
    });
    await page.goto(path);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    await expect(page.locator('[data-path]')).toHaveText(path);
    expect(violations).toEqual([]);
  });
}

test('la trampa abre y cierra la boca; con movimiento reducido queda cerrada', async ({ page }) => {
  await page.goto('/trap.html');
  await expect(page.locator('.trap__frame')).toHaveCount(2);
  await expect(page.locator('.trap__frame--open')).toHaveCSS('animation-name', 'jaw');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.trap__frame--open')).toBeHidden();
  await expect(page.locator('.trap__frame--closed')).toBeVisible();
});

test('la tarjeta de curl es texto plano con los datos del perfil', async ({ request }) => {
  const response = await request.get('/curl.txt');
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain('DAYAN CABRERA CORVO');
  expect(text).toContain('https://dayancabrera.vercel.app/es/');
});
