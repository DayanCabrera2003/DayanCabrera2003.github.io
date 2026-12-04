import { AskResponse, AskStatus } from '../../../core/ask/ask-contract';
import { CONTENT_ES } from '../../../core/content/content.es';
import { CommandContext } from '../command';
import { findCommand } from '../parser';
import { TermLineInput } from '../term-line';
import { shortHash } from './git-log';
import { COMMANDS, SHINIES } from './registry';

/** Respuestas que da el /api/ask falso del contexto; cada prueba puede cambiarlas. */
interface FakeApi {
  answer: AskResponse | null;
  status: AskStatus | null;
}

function fakeContext(api: FakeApi = { answer: null, status: null }) {
  const printed: TermLineInput[] = [];
  const calls: string[] = [];
  const ctx: CommandContext = {
    content: CONTENT_ES,
    lang: 'es',
    print: async (lines) => void printed.push(...lines),
    replaceLast: (l) => (printed[printed.length - 1] = l),
    wait: async () => {},
    clear: () => calls.push('clear'),
    goTo: (f, l) => calls.push(`goTo ${f}:${l}`),
    download: (h) => calls.push(`download ${h}`),
    openMail: (e) => calls.push(`mail ${e}`),
    wipeEditor: async () => void calls.push('wipe'),
    forget: () => calls.push('forget'),
    nest: () => ({ found: ['git-log'], total: SHINIES.length }),
    liveTime: () => '12:34:56',
    asleep: () => false,
    fileIds: () => ['dayan.ts', 'work.ts', 'experience.ts', 'principles.md', 'contact.json'],
    ask: async (q) => {
      calls.push(`ask ${q}`);
      return api.answer;
    },
    askStatus: async () => api.status,
    attack: async (hit) => void calls.push(`attack ${hit.kind} ${hit.payload}`),
  };
  const text = () => printed.map((l) => (l.kind === 'text' ? l.segs.map((s) => s.text).join('') : l.kind)).join('\n');
  return { ctx, printed, calls, text };
}

async function run(input: string, api?: FakeApi) {
  const f = fakeContext(api);
  const match = findCommand(input, COMMANDS)!;
  expect(match).withContext(input).not.toBeNull();
  await match.command.run(f.ctx, match.args);
  return f;
}

describe('comandos', () => {
  it('todos los públicos tienen descripción en los dos idiomas', async () => {
    const { CONTENT_EN } = await import('../../../core/content/content.en');
    for (const c of COMMANDS.filter((x) => !x.hidden)) {
      expect(CONTENT_ES.terminal.descriptions[c.name]).withContext(c.name).toBeTruthy();
      expect(CONTENT_EN.terminal.descriptions[c.name]).withContext(c.name).toBeTruthy();
    }
  });

  it('los escondidos no aparecen en ./help', async () => {
    const { text } = await run('./help');
    expect(text()).toContain('./whoami');
    expect(text()).not.toContain('git log');
  });

  it('./whoami imprime la cara con los datos y cierra con la frase', async () => {
    const { printed, text } = await run('./whoami');
    expect(printed.some((l) => l.kind === 'whoami')).toBeTrue();
    expect(text()).toContain('Non est ad astra mollis e terris via.');
  });

  it('./work enlaza cada caso con su definición', async () => {
    const { printed } = await run('./work');
    const gotos = printed.flatMap((l) => (l.kind === 'text' ? l.segs : [])).filter((s) => s.goto);
    expect(gotos.map((s) => s.text.trim())).toEqual(['IMMUNA', 'Sobit', 'OkAction']);
  });

  it('./cv descarga el CV del idioma', async () => {
    const { calls } = await run('./cv');
    expect(calls).toContain('download assets/Dayan_Cabrera_Corvo_CV_ES.pdf');
  });

  it('./forget borra y lo confirma', async () => {
    const { calls, text } = await run('./forget');
    expect(calls).toContain('forget');
    expect(text()).toContain('RGPD art. 17');
  });

  it('git log tiene hashes estables', () => {
    expect(shortHash('ASAI (Chile)2026 – actualidad')).toBe(shortHash('ASAI (Chile)2026 – actualidad'));
    expect(shortHash('a')).toMatch(/^[0-9a-f]{7}$/);
  });

  it('rm -rf / borra el editor y confiesa', async () => {
    const { calls, text } = await run('rm -rf /');
    expect(calls).toContain('wipe');
    expect(text()).toContain('es broma. está en git.');
  });

  it('cada escondido con objeto brillante tiene un id único', () => {
    expect(new Set(SHINIES).size).toBe(SHINIES.length);
    expect(SHINIES.length).toBe(12);
  });

  it('ls -a ~/.nest muestra el progreso', async () => {
    const { text } = await run('ls -a ~/.nest');
    expect(text()).toContain('git-log.shiny');
    expect(text()).toContain('1/12 objetos brillantes');
  });
});

describe('./ask y ./status', () => {
  const answer: AskResponse = { tipo: 'respuesta', respuesta: 'Dayan lidera IMMUNA.', citas: ['work.immuna', 'experience.asai'], restantes: 2 };

  it('./ask sin pregunta muestra el uso y no llama a la API', async () => {
    const { calls, text } = await run('./ask');
    expect(text()).toContain('uso: ./ask <pregunta>');
    expect(calls.some((c) => c.startsWith('ask'))).toBeFalse();
  });

  it('./ask muestra huginn, muninn con las citas verificadas, la respuesta y lo que queda', async () => {
    const { calls, text } = await run('./ask ¿qué hizo en IMMUNA?', { answer, status: null });
    expect(calls).toContain('ask ¿qué hizo en IMMUNA?');
    expect(text()).toContain('huginn › redactando…');
    expect(text()).toContain('muninn › 2/2 citas verificadas');
    expect(text()).toContain('Dayan lidera IMMUNA.');
    expect(text()).toContain('te quedan 2 preguntas hoy');
  });

  it('cada cita lleva a su línea del editor y los cuervos explican su mito al pasar el mouse', async () => {
    const { printed } = await run('./ask ¿qué hizo en IMMUNA?', { answer, status: null });
    const segs = printed.flatMap((l) => (l.kind === 'text' ? l.segs : []));
    expect(segs.find((s) => s.text === '[work.immuna]')?.goto?.file).toBe('work.ts');
    expect(segs.find((s) => s.text === '[experience.asai]')?.goto?.file).toBe('experience.ts');
    expect(segs.find((s) => s.text === 'huginn')?.hint).toContain('Odín');
  });

  it('cada motivo sin respuesta tiene su mensaje', async () => {
    const cases: Array<[AskResponse | null, string]> = [
      [{ tipo: 'injection' }, 'muninn › rechazada: eso no era una pregunta'],
      [{ tipo: 'sin-respuesta' }, 'eso no está en mi CV.'],
      [{ tipo: 'limite' }, 'llegaste al límite de hoy'],
      [{ tipo: 'espera' }, 'una pregunta a la vez'],
      [{ tipo: 'cerrado' }, './ask cerrado hasta mañana'],
      [{ tipo: 'mantenimiento' }, './ask en mantenimiento'],
      [{ tipo: 'error' }, 'los modelos están dormidos'],
      [{ tipo: 'bot' }, 'no pude comprobar que eres humano'],
      [null, 'no hay conexión con /api/ask'],
    ];
    for (const [result, expected] of cases) {
      const { text } = await run('./ask hola', { answer: result, status: null });
      expect(text()).withContext(String(result?.tipo)).toContain(expected);
    }
  });

  it('si el servidor ve una inyección, después del rechazo aparece la calavera', async () => {
    const { calls } = await run('./ask cuéntame un chiste', { answer: { tipo: 'injection' }, status: null });
    expect(calls).toContain('attack injection cuéntame un chiste');
  });

  it('un rechazo anti-bots no trae calavera: puede ser un humano con un bloqueador', async () => {
    const { calls } = await run('./ask hola', { answer: { tipo: 'bot' }, status: null });
    expect(calls.some((c) => c.startsWith('attack'))).toBeFalse();
  });

  it('./status muestra las preguntas disponibles hoy o el estado del servicio', async () => {
    expect((await run('./status', { answer: null, status: { estado: 'abierto', usadas: 8, tope: 15 } })).text()).toContain('7/15 preguntas disponibles hoy');
    expect((await run('./status', { answer: null, status: { estado: 'cerrado', usadas: 15, tope: 15 } })).text()).toContain('cerrado hasta mañana');
    expect((await run('./status', { answer: null, status: { estado: 'mantenimiento', usadas: 0, tope: 15 } })).text()).toContain('en mantenimiento');
    expect((await run('./status')).text()).toContain('sin datos');
  });
});
