import { CONTENT_EN } from '../../core/content/content.en';
import { CONTENT_ES } from '../../core/content/content.es';
import { dayanFile } from './dayan-file';
import { CodeLine } from './tokens';

const text = (line: CodeLine) => line.map((t) => t.text).join('');

describe('dayanFile', () => {
  it('abre con la frase en latín y su traducción como nota', () => {
    const file = dayanFile(CONTENT_ES);
    expect(text(file.lines[0])).toBe('// Non est ad astra mollis e terris via. — Séneca');
    expect(file.lines[0][0].note).toBe('No hay camino fácil de la tierra a las estrellas.');
  });

  it('declara la seguridad en la línea 2, antes de cualquier código', () => {
    expect(text(dayanFile(CONTENT_EN).lines[1])).toBe(
      '// security, tests, clean architecture — declared before line 3, not an afterthought.',
    );
  });

  it('importa los tres casos como enlaces a su definición', () => {
    const refs = dayanFile(CONTENT_EN).lines[2].filter((t) => t.ref).map((t) => t.ref);
    expect(refs).toEqual(['IMMUNA', 'Sobit', 'OkAction']);
  });

  it('lleva el titular, la presentación y la disponibilidad del contenido', () => {
    const all = dayanFile(CONTENT_ES).lines.map(text).join('\n');
    expect(all).toContain(CONTENT_ES.intro.headline);
    expect(all).toContain(CONTENT_ES.intro.lede);
    expect(all).toContain(CONTENT_ES.intro.availability);
  });

  it('marca la hora y el estado como valores vivos con valores neutros', () => {
    const tokens = dayanFile(CONTENT_ES).lines.flat();
    expect(tokens.find((t) => t.live === 'localTime')?.text).toBe("'--:--:--'");
    expect(tokens.find((t) => t.live === 'status')?.text).toBe("'online'");
  });

  it('registra la línea donde se define dayan', () => {
    const file = dayanFile(CONTENT_EN);
    expect(text(file.lines[file.defines['dayan']])).toBe('export const dayan = {');
  });

  it('declara coffee_today como valor vivo con el valor del prerender', () => {
    const file = dayanFile(CONTENT_ES);
    const line = file.lines.find((l) => l.some((t) => t.live === 'coffee'))!;
    expect(text(line)).toBe('  coffee_today: 3,');
  });

  it('declara last_push como valor vivo con un valor neutro y su comentario', () => {
    const file = dayanFile(CONTENT_ES);
    const line = file.lines.find((l) => l.some((t) => t.live === 'push'))!;
    expect(text(line)).toBe("  last_push: '…',  // último push público");
  });
});
