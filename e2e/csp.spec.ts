import { expect, test } from '@playwright/test';
import { stubBotId } from './botid-stub';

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

    // El servidor de pruebas no tiene /api: sin esto, el 404 de /api/live sale como error de
    // consola y se confunde con una violación. ./ask responde algo fijo para probar su salida.
    await page.route('**/api/live', (route) => route.fulfill({ json: { repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' } }));
    await page.route('**/api/ask', (route) =>
      route.fulfill({ json: { tipo: 'respuesta', respuesta: 'Dayan lidera IMMUNA.', citas: ['work.immuna'], restantes: 2 } }),
    );

    // ./ask carga el script de BotID: pasa por la política "default" de Trusted Types.
    await stubBotId(page);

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
    // ./ask hace fetch a /api/ask (connect-src 'self') y pinta citas y hover nuevos.
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    await page.locator('#term-input').fill('./ask hola');
    await page.locator('#term-input').press('Enter');
    await expect(page.locator('.term__goto', { hasText: '[work.immuna]' })).toBeVisible();
    // Los overlays de los efectos insertan sus estilos al aparecer: paleta, problemas y salvapantallas.
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('#bottom-tab-problems').click();
    await expect(page.locator('#bottom-problems')).toBeVisible();
    // La calavera: diálogo, arte animado y registro tecleado también tienen que pasar la CSP.
    // La terminal quedó oculta tras la pestaña de problemas: se vuelve a ella antes de escribir.
    await page.locator('#bottom-tab-terminal').click();
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    await page.locator('#term-input').fill('<script>alert(1)</script>');
    await page.locator('#term-input').press('Enter');
    await page.clock.fastForward(1_000);
    await expect(page.locator('dialog.skull')).toBeVisible();
    await page.clock.fastForward(4_000);
    await expect(page.locator('.skull__outro').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.skull')).toHaveCount(0);
    await page.clock.fastForward(31_000);
    await expect(page.locator('.saver')).toBeVisible();
    await page.mouse.move(20, 20);
    await expect(page.locator('.saver')).toHaveCount(0);
    expect(violations).toEqual([]);
  });
}
