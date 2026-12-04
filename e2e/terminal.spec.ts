import { Page, expect, test } from '@playwright/test';

async function openHydrated(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
}

// Mientras corre el arranque o un comando, Enter no hace nada: antes de escribir se espera a que
// el panel deje de estar ocupado (esperar a la última línea no basta, aún queda una pausa).
async function run(page: Page, command: string): Promise<void> {
  await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#term-input').fill(command);
  await page.locator('#term-input').press('Enter');
}

test('arranca con la invitación y ./ muestra los comandos', async ({ page }) => {
  await openHydrated(page);
  await expect(page.locator('.term__out')).toContainText('type ./ to see the commands');
  await page.locator('#term-input').pressSequentially('./');
  await expect(page.getByRole('listbox')).toContainText('./whoami');
  await page.locator('#term-input').press('Tab');
  await expect(page.locator('#term-input')).toHaveValue('./whoami');
});

test('./whoami pinta la cara con sus 57 filas y los datos', async ({ page }) => {
  await openHydrated(page);
  await run(page, './whoami');
  await expect(page.locator('.face .face__row')).toHaveCount(57);
  await expect(page.locator('.term__info')).toContainText('Dayan Cabrera Corvo');
});

test('./work abre la definición en el editor', async ({ page }) => {
  await openHydrated(page, '/es/');
  await run(page, './work');
  await page.locator('.term__goto', { hasText: 'OkAction' }).click();
  await expect(page.getByRole('tab', { name: 'work.ts' })).toHaveAttribute('aria-selected', 'true');
});

test('lo escrito se muestra como texto, nunca como HTML', async ({ page }) => {
  await openHydrated(page);
  await run(page, '<b>hola</b>');
  await expect(page.locator('.term__out')).toContainText('command not found: <b>hola</b>');
  // El prompt lleva su propio <b>~</b>: solo importa que el texto escrito no cree ninguno.
  await expect(page.locator('.term__out .tone--white b')).toHaveCount(0);
});

test('un payload recibe la calavera y tampoco se interpreta', async ({ page }) => {
  await openHydrated(page);
  await run(page, '<img src=x onerror="document.title=\'pwned\'">');
  await expect(page.locator('dialog.skull')).toContainText('<img src=x onerror="document.title=\'pwned\'">');
  await expect(page.locator('img')).toHaveCount(0);
  expect(await page.title()).not.toBe('pwned');
});

test('un comando escondido aparece en el nido y ./forget lo borra', async ({ page }) => {
  await openHydrated(page);
  await run(page, 'sudo su');
  await expect(page.locator('.explorer__shiny')).toHaveText(['sudo-su.shiny']);
  await run(page, './forget');
  await expect(page.locator('.explorer__shiny')).toHaveCount(0);
});

test.describe('en celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('los botones ejecutan comandos sin escribir', async ({ page }) => {
    await openHydrated(page);
    await page.locator('.term__chip', { hasText: './contact' }).click();
    await expect(page.locator('.term__out')).toContainText('dayancorvo@gmail.com');
  });
});

test.describe('./whoami en escritorio', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('la cara es más alta que el panel pero los datos y la cara casi entera quedan a la vista', async ({ page }) => {
    await openHydrated(page);
    await run(page, './whoami');
    await expect(page.locator('.face .face__row')).toHaveCount(57);
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    const view = (await page.locator('.term__body').boundingBox())!;
    const info = (await page.locator('.term__info').boundingBox())!;
    const face = (await page.locator('.term__who .face').boundingBox())!;
    // Los datos completos dentro del área visible de la salida.
    expect(info.y).toBeGreaterThanOrEqual(view.y - 1);
    expect(info.y + info.height).toBeLessThanOrEqual(view.y + view.height + 1);
    // Toda la cara o casi (95 %) visible.
    const shown = Math.min(face.y + face.height, view.y + view.height) - Math.max(face.y, view.y);
    expect(shown / face.height).toBeGreaterThanOrEqual(0.95);
  });
});
