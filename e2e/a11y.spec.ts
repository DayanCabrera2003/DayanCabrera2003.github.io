import AxeBuilder from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';

// Accesibilidad con axe (WCAG 2.1 A y AA) en las páginas y en la calavera abierta. axe solo ve
// lo que está en el DOM: la revisión con teclado y lector de pantalla sigue siendo manual.
async function audit(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  // Se imprime cada violación con su regla y sus nodos para poder corregirla sin volver a correr.
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/live', (route) => route.fulfill({ json: { repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' } }));
});

for (const path of ['/', '/es/']) {
  test(`${path} no tiene problemas de accesibilidad detectables`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    await audit(page);
  });
}

test('la calavera abierta tampoco', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#term-input').fill('<script>');
  await page.locator('#term-input').press('Enter');
  await expect(page.locator('.skull__outro')).toHaveCount(2);
  await audit(page);
});

for (const path of ['/404.html', '/trap.html']) {
  test(`${path} tampoco`, async ({ page }) => {
    await page.goto(path);
    await audit(page);
  });
}
