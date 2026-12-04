import { Page, expect, test } from '@playwright/test';

// Igual que en ide.spec.ts: el reloj de Asunción arranca justo después de hidratar, junto con
// los efectos. Antes de eso no hay oyentes que probar.
async function hydrated(page: Page): Promise<void> {
  await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
}

async function openHydrated(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await hydrated(page);
}

test('el HTML prerenderizado trae el código entero, sin nada oculto por el tecleo', async ({ request }) => {
  const raw = await (await request.get('/')).text();
  // La clase aparece en el CSS incrustado del componente; lo que no debe haber es un elemento que la lleve.
  expect(raw).not.toMatch(/class="[^"]*line--pending/);
  expect(raw.replace(/<[^>]*>/g, '')).toContain('coffee_today: 3,');
});

test('la primera visita teclea dayan.ts, una tecla lo salta y al recargar no se repite', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#panel-dayan-ts .line--pending').first()).toBeAttached();
  await expect(page.locator('#panel-dayan-ts')).toHaveAttribute('aria-busy', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel-dayan-ts .line--pending')).toHaveCount(0);
  await page.reload();
  await hydrated(page);
  expect(await page.evaluate(() => sessionStorage.getItem('portfolio.typed'))).toBe('1');
  await expect(page.locator('#panel-dayan-ts .line--pending')).toHaveCount(0);
});

test('cambiar de archivo hace glitch y teclea rápido el archivo nuevo', async ({ page }) => {
  await openHydrated(page);
  await page.getByRole('tab', { name: 'work.ts' }).click();
  await expect(page.locator('#editor')).toHaveClass(/glitch/);
  await expect(page.locator('#panel-work-ts .line--pending')).toHaveCount(0);
  await expect(page.locator('#panel-work-ts')).toContainText('export const IMMUNA');
});

test('la linterna sigue al mouse sobre el editor', async ({ page }) => {
  await openHydrated(page);
  const box = (await page.locator('#editor').boundingBox())!;
  await page.mouse.move(box.x + 120, box.y + 80);
  await expect(page.locator('.flashlight__field')).not.toHaveText('');
  await expect(page.locator('app-flashlight')).toHaveAttribute('style', /--mx/);
});

test('el cursor fantasma sube el café, el linter se queja y PROBLEMS lo cuenta', async ({ page }) => {
  await page.clock.install();
  await openHydrated(page);
  // El fantasma no edita mientras se teclea: se salta el tecleo de la primera visita.
  await page.keyboard.press('Escape');
  const coffee = page.locator('#panel-dayan-ts .tk--number');
  await expect(coffee).toHaveText('3');
  // Dos visitas del fantasma: 3 → 4 → 5.
  await page.clock.runFor(16_000);
  await expect(coffee).toHaveText('5');
  await expect(coffee).toHaveClass(/tk--warn/);
  await expect(page.locator('#bottom-tab-problems')).toContainText('PROBLEMS 1');
  await page.locator('.status__problems').click();
  await expect(page.locator('#bottom-problems')).toBeVisible();
  await page.locator('.problems__item--warn').click();
  await expect(page.locator('#panel-dayan-ts .line--flash')).toContainText('coffee_today');
});

test('tras 30 s sin tocar nada aparece el salvapantallas y el mouse lo cierra', async ({ page }) => {
  await page.clock.install();
  await openHydrated(page);
  await page.clock.fastForward(31_000);
  await expect(page.locator('.saver')).toBeVisible();
  await expect(page.locator('.saver .face')).toBeVisible();
  await page.mouse.move(20, 20);
  await expect(page.locator('.saver')).toHaveCount(0);
});

test('el sonido empieza apagado y la elección se recuerda', async ({ page }) => {
  await openHydrated(page);
  const sound = page.locator('.status__sound');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('portfolio.sound'))).toBe('on');
  await page.reload();
  await hydrated(page);
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
});

test.describe('paleta de comandos', () => {
  const dialog = (page: Page) => page.getByRole('dialog', { name: 'Command palette' });

  test('Ctrl+K busca un archivo y Enter lo abre', async ({ page }) => {
    await openHydrated(page);
    await page.keyboard.press('Control+k');
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Command palette' })).toBeFocused();
    await page.keyboard.type('contact');
    await expect(page.getByRole('option').first()).toContainText('contact.json');
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.getByRole('tab', { name: 'contact.json' })).toHaveAttribute('aria-selected', 'true');
  });

  test('Esc cierra y devuelve el foco al botón que la abrió', async ({ page }) => {
    await openHydrated(page);
    await page.locator('.status__palette').click();
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(page.locator('.status__palette')).toBeFocused();
  });

  test('ejecuta comandos de la terminal y cambia de idioma', async ({ page }) => {
    await openHydrated(page);
    await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
    await page.keyboard.press('Control+k');
    // El diálogo enfoca la búsqueda después de pintar: sin esperar, las teclas se pierden.
    await expect(page.getByRole('combobox', { name: 'Command palette' })).toBeFocused();
    await page.keyboard.type('whoami');
    await page.keyboard.press('Enter');
    await expect(page.locator('.face')).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('combobox', { name: 'Command palette' })).toBeFocused();
    await page.keyboard.type('espanol');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/es\/?$/);
  });
});

test('el cuervo de la barra de estado mira a la terminal cuando se escribe', async ({ page }) => {
  await openHydrated(page);
  await expect(page.locator('app-status-crow .crow')).toHaveCount(1);
  await page.locator('#term-input').pressSequentially('./');
  await expect(page.locator('.crow--look')).toHaveCount(1);
});

test.describe('con movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no hay tecleo, glitch, linterna, cursor fantasma, salvapantallas ni giro del cuervo', async ({ page }) => {
    await page.clock.install();
    await openHydrated(page);
    await expect(page.locator('.line--pending')).toHaveCount(0);
    await page.getByRole('tab', { name: 'work.ts' }).click();
    await expect(page.locator('#editor')).not.toHaveClass(/glitch/);
    await page.getByRole('tab', { name: 'dayan.ts' }).click();
    const box = (await page.locator('#editor').boundingBox())!;
    await page.mouse.move(box.x + 120, box.y + 80);
    await expect(page.locator('.flashlight__field')).toHaveText('');
    await page.locator('#term-input').pressSequentially('./');
    await expect(page.locator('.crow--look')).toHaveCount(0);
    await page.clock.fastForward(31_000);
    await expect(page.locator('.saver')).toHaveCount(0);
    await expect(page.locator('.ghost')).toHaveCount(0);
    await expect(page.locator('#panel-dayan-ts .tk--number')).toHaveText('3');
  });
});

test.describe('en celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('el botón de la barra de estado abre la paleta', async ({ page }) => {
    await openHydrated(page);
    await page.locator('.status__palette').click();
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
  });
});
