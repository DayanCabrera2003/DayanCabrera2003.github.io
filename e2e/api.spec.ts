import { Page, expect, test } from '@playwright/test';
import { stubBotId } from './botid-stub';

// El servidor de pruebas es estático y no tiene /api: cada prueba intercepta la ruta con
// page.route y responde lo que necesita. Así ninguna prueba llama a OpenRouter, a Upstash ni a
// GitHub, y el CI no necesita secretos.

async function openHydrated(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await expect(page.locator('.status')).toContainText(/Asunción \d\d:\d\d/);
}

async function run(page: Page, command: string): Promise<void> {
  await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#term-input').fill(command);
  await page.locator('#term-input').press('Enter');
}

test.beforeEach(({ page }) => stubBotId(page));

const ANSWER = {
  tipo: 'respuesta',
  respuesta: 'Dayan es el desarrollador principal de IMMUNA.',
  citas: ['work.immuna'],
  restantes: 2,
};

test('./ask manda la pregunta, muestra a Huginn y Muninn, y la cita abre el editor', async ({ page }) => {
  let sent: unknown;
  await page.route('**/api/ask', async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: ANSWER });
  });
  await openHydrated(page, '/es/');
  await run(page, './ask ¿qué hizo en IMMUNA?');
  const out = page.locator('.term__out');
  await expect(out).toContainText('huginn › redactando…');
  await expect(out).toContainText('muninn › 1/1 citas verificadas');
  await expect(out).toContainText('Dayan es el desarrollador principal de IMMUNA.');
  await expect(out).toContainText('te quedan 2 preguntas hoy');
  expect(sent).toEqual({ pregunta: '¿qué hizo en IMMUNA?', idioma: 'es' });
  await expect(page.locator('.term__out span[title*="Odín"]').first()).toHaveText('huginn');
  await page.locator('.term__goto', { hasText: '[work.immuna]' }).click();
  await expect(page.getByRole('tab', { name: 'work.ts' })).toHaveAttribute('aria-selected', 'true');
});

test('la respuesta del modelo se muestra como texto, nunca como HTML', async ({ page }) => {
  await page.route('**/api/ask', (route) =>
    route.fulfill({ json: { ...ANSWER, respuesta: '<img src=x onerror="document.title=\'pwned\'">' } }),
  );
  await openHydrated(page);
  await run(page, './ask hi');
  await expect(page.locator('.term__out')).toContainText('<img src=x');
  await expect(page.locator('.term__out img')).toHaveCount(0);
  expect(await page.title()).not.toBe('pwned');
});

test('mientras ./ask espera, lo que se escribe entra en la cola y corre después', async ({ page }) => {
  let release!: () => void;
  const answered = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/ask', async (route) => {
    await answered;
    await route.fulfill({ json: ANSWER });
  });
  await openHydrated(page);
  await run(page, './ask what did he build?');
  await expect(page.locator('.term')).toHaveAttribute('aria-busy', 'true');
  // Enter con la terminal ocupada encola lo escrito (el input se vacía) y corre al liberarse.
  await page.locator('#term-input').fill('./contact');
  await page.locator('#term-input').press('Enter');
  await expect(page.locator('#term-input')).toHaveValue('');
  await expect(page.locator('.term__out')).not.toContainText('dayancorvo@gmail.com');
  release();
  await expect(page.locator('.term__out')).toContainText('1/1 citations verified');
  await expect(page.locator('.term__out')).toContainText('dayancorvo@gmail.com');
});

test('límite, mantenimiento y red caída tienen su mensaje', async ({ page }) => {
  const replies = [{ status: 429, json: { tipo: 'limite' } }, { status: 503, json: { tipo: 'mantenimiento' } }];
  await page.route('**/api/ask', async (route) => {
    const next = replies.shift();
    if (next) await route.fulfill(next);
    else await route.abort('failed');
  });
  await openHydrated(page, '/es/');
  await run(page, './ask uno');
  await expect(page.locator('.term__out')).toContainText('llegaste al límite de hoy');
  await run(page, './ask dos');
  await expect(page.locator('.term__out')).toContainText('./ask en mantenimiento');
  await run(page, './ask tres');
  await expect(page.locator('.term__out')).toContainText('no hay conexión con /api/ask');
});

test('./ask lleva la cabecera de BotID; ./status no la necesita', async ({ page }) => {
  const headers: Record<string, string | undefined> = {};
  await page.route('**/api/ask', async (route) => {
    headers[route.request().method()] = route.request().headers()['x-is-human'];
    await route.fulfill(route.request().method() === 'POST' ? { json: ANSWER } : { json: { estado: 'abierto', usadas: 0, tope: 15 } });
  });
  await openHydrated(page);
  await run(page, './ask what did he build?');
  await expect(page.locator('.term__out')).toContainText('1/1 citations verified');
  await run(page, './status');
  await expect(page.locator('.term__out')).toContainText('15/15');
  expect(JSON.parse(headers['POST']!)).toMatchObject({ v: 'e2e' });
  expect(headers['GET']).toBeUndefined();
});

test('si BotID no deja pasar, el mensaje lo dice sin calavera', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ status: 403, json: { tipo: 'bot' } }));
  await openHydrated(page, '/es/');
  await run(page, './ask hola');
  await expect(page.locator('.term__out')).toContainText('no pude comprobar que eres humano');
  await expect(page.locator('.skull')).toHaveCount(0);
});

test('./status muestra las preguntas disponibles hoy', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.fulfill({ json: { estado: 'abierto', usadas: 8, tope: 15 } }));
  await openHydrated(page, '/es/');
  await run(page, './status');
  await expect(page.locator('.term__out')).toContainText('7/15 preguntas disponibles hoy');
});

test('last_push muestra el último push público, o null si /api/live falla', async ({ page }) => {
  const fecha = new Date(Date.now() - 2 * 3600_000).toISOString();
  await page.route('**/api/live', (route) => route.fulfill({ json: { repo: 'portfolio', fecha } }));
  await openHydrated(page);
  await expect(page.locator('#panel-dayan-ts')).toContainText("last_push: 'portfolio · 2 hours ago'");

  await page.unroute('**/api/live');
  await page.route('**/api/live', (route) => route.fulfill({ status: 502, json: {} }));
  await openHydrated(page, '/es/');
  await expect(page.locator('#panel-dayan-ts')).toContainText('last_push: null');
});
