import { CONTENT_ES } from '../../../core/content/content.es';
import { CommandContext } from '../command';
import { findCommand } from '../parser';
import { TermLineInput } from '../term-line';
import { shortHash } from './git-log';
import { COMMANDS, SHINIES } from './registry';

function fakeContext() {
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
  };
  const text = () => printed.map((l) => (l.kind === 'text' ? l.segs.map((s) => s.text).join('') : l.kind)).join('\n');
  return { ctx, printed, calls, text };
}

async function run(input: string) {
  const f = fakeContext();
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
