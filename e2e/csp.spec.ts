import { expect, test } from '@playwright/test';

for (const path of ['/', '/es/']) {
  test(`${path} carga e hidrata sin violaciones de CSP ni de Trusted Types`, async ({ page }) => {
    const violations: string[] = [];
    // El evento securitypolicyviolation cubre CSP y Trusted Types; se reenvía a la consola
    // para recogerlo desde la prueba.
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        console.error(`csp-violation ${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    page.on('console', (message) => {
      if (message.type() === 'error') violations.push(message.text());
    });

    // Reloj simulado para poder adelantar el tiempo hasta el salvapantallas.
    await page.clock.install();
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Dayan Cabrera Corvo');
    // La tarjeta de hover inserta estilos en línea al aparecer: también tiene que pasar la CSP.
    await page.locator('button.tk--ref').first().hover();
    await expect(page.locator('#ide-hover')).toBeVisible();
    // La cara animada de ./whoami también tiene que pasar la CSP.
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    await page.locator('#term-input').fill('./whoami');
    await page.locator('#term-input').press('Enter');
    await expect(page.locator('.face')).toBeVisible();
    // Los overlays de los efectos insertan sus estilos al aparecer: paleta, problemas y salvapantallas.
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('#bottom-tab-problems').click();
    await expect(page.locator('#bottom-problems')).toBeVisible();
    await page.clock.fastForward(31_000);
    await expect(page.locator('.saver')).toBeVisible();
    await page.mouse.move(20, 20);
    await expect(page.locator('.saver')).toHaveCount(0);
    expect(violations).toEqual([]);
  });
}
