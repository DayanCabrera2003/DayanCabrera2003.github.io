import { CONTENT_ES } from '../../core/content/content.es';
import { buildWorkspace } from '../code-model/workspace';
import { COMMANDS } from '../terminal/commands/registry';
import { paletteItems } from './palette-items';

describe('paletteItems', () => {
  const items = paletteItems(CONTENT_ES, buildWorkspace(CONTENT_ES), COMMANDS, 'es');
  const labels = items.map((i) => i.label);

  it('lista los cinco archivos, los símbolos y el CV', () => {
    expect(labels).toContain('dayan.ts');
    expect(labels).toContain('contact.json');
    expect(labels).toContain('IMMUNA');
    expect(items.find((i) => i.id === 'cv')?.action).toEqual({ kind: 'cv', href: CONTENT_ES.terminal.cv.href });
  });

  it('el símbolo lleva a su definición', () => {
    const ws = buildWorkspace(CONTENT_ES);
    expect(items.find((i) => i.label === 'Sobit')?.action).toEqual({ kind: 'symbol', file: 'work.ts', line: ws.symbols['Sobit'].line });
  });

  it('solo los comandos públicos que no piden texto, con su descripción', () => {
    expect(labels).toContain('./whoami');
    expect(labels).not.toContain('./ask');
    expect(labels).not.toContain('sudo su');
    expect(items.find((i) => i.label === './cv')?.detail).toBe(CONTENT_ES.terminal.descriptions['./cv']);
  });

  it('ofrece el otro idioma', () => {
    expect(items.find((i) => i.id === 'lang')?.action).toEqual({ kind: 'lang', lang: 'en' });
  });

  it('los ids no se repiten', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  });
});
