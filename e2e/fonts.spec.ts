import { Page, expect, test } from '@playwright/test';

// El arte ASCII solo se alinea con la fuente propia. El navegador le pone a <pre> su propia
// monoespaciada, que en algunos sistemas resuelve a una fuente con anchos distintos: estas pruebas
// vigilan que cada <pre> con arte use PortMono.

async function fontOf(page: Page, selector: string): Promise<string> {
  const el = page.locator(selector).first();
  await expect(el).toBeAttached();
  return el.evaluate((node) => getComputedStyle(node).fontFamily);
}

async function openHydrated(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
}

async function run(page: Page, command: string): Promise<void> {
  await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#term-input').fill(command);
  await page.locator('#term-input').press('Enter');
}

test('la cara de ./whoami y el cuervo usan la fuente propia', async ({ page }) => {
  await openHydrated(page);
  await run(page, './whoami');
  expect(await fontOf(page, '.face')).toMatch(/^"?PortMono/);
  expect(await fontOf(page, '.crow')).toMatch(/^"?PortMono/);
});

test('la calavera usa la fuente propia', async ({ page }) => {
  await openHydrated(page);
  await run(page, '<script>alert(1)</script>');
  expect(await fontOf(page, '.skull__art')).toMatch(/^"?PortMono/);
});

test('la calavera de la página trampa usa la fuente propia', async ({ page }) => {
  await page.goto('/trap.html');
  expect(await fontOf(page, '.trap__frame')).toMatch(/^"?PortMono/);
});
