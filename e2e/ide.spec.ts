import { Page, expect, test } from '@playwright/test';

// mouseenter no burbujea y la reproducción de eventos de Angular no lo repite: antes de pasar el
// mouse o usar el teclado hay que esperar a que la página hidrate. El reloj arranca justo después.
async function openHydrated(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
}

test.describe('IDE en escritorio', () => {
  test('el hover muestra el resumen y el clic abre la definición', async ({ page }) => {
    await openHydrated(page);
    await page.locator('#panel-dayan-ts button.tk--ref', { hasText: 'Sobit' }).first().hover();
    await expect(page.locator('#ide-hover')).toContainText('const Sobit: CaseStudy');
    await page.locator('#panel-dayan-ts button.tk--ref', { hasText: 'Sobit' }).first().click();
    await expect(page.getByRole('tab', { name: 'work.ts' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-work-ts')).toBeVisible();
    await expect(page.locator('#panel-work-ts .line--flash')).toContainText('export const Sobit');
  });

  test('el reloj de Asunción arranca después de hidratar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#panel-dayan-ts')).not.toContainText("'--:--:--'");
    await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
  });

  test('las flechas cambian de pestaña', async ({ page }) => {
    await openHydrated(page);
    await page.getByRole('tab', { name: 'dayan.ts' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'work.ts' })).toBeFocused();
    await expect(page.locator('#panel-work-ts')).toBeVisible();
  });

  test('cambiar de idioma conserva el archivo abierto', async ({ page }) => {
    await openHydrated(page);
    await page.getByRole('tab', { name: 'experience.ts' }).click();
    await page.locator('.status__lang a', { hasText: 'ES' }).click();
    await expect(page).toHaveURL(/\/es\/?$/);
    await expect(page.getByRole('tab', { name: 'experience.ts' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-experience-ts')).toContainText('Experiencia');
  });
});

test.describe('IDE en celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('el explorador es un cajón que se cierra al elegir un archivo', async ({ page }) => {
    await openHydrated(page);
    const menu = page.getByRole('button', { name: 'Open the explorer' });
    await expect(page.locator('#explorer')).toBeHidden();
    await menu.click();
    await page.locator('#explorer').getByRole('button', { name: 'contact.json' }).click();
    await expect(page.locator('#explorer')).toBeHidden();
    await expect(page.locator('#panel-contact-json')).toContainText('dayancorvo@gmail.com');
  });
});

test('sin JavaScript se lee todo el contenido', async ({ request }) => {
  // El código está partido en un <span> por token: se quitan las etiquetas para leer el texto.
  const html = (await (await request.get('/es/')).text()).replace(/<[^>]*>/g, '');
  for (const text of [
    'Non est ad astra mollis e terris via',
    'export const IMMUNA: CaseStudy',
    'export const experience',
    'Cómo trabajo',
    'dayancorvo@gmail.com',
  ]) {
    expect(html).toContain(text);
  }
});
