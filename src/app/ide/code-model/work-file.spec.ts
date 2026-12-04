import { CONTENT_ES } from '../../core/content/content.es';
import { workFile } from './work-file';
import { CodeLine } from './tokens';

const text = (line: CodeLine) => line.map((t) => t.text).join('');

describe('workFile', () => {
  const file = workFile(CONTENT_ES);
  const all = file.lines.map(text).join('\n');

  it('define cada caso en la línea registrada', () => {
    for (const k of CONTENT_ES.work.cases) {
      expect(text(file.lines[file.defines[k.symbol]])).toBe(`export const ${k.symbol}: CaseStudy = {`);
    }
  });

  it('incluye el título y todos los párrafos de cada caso', () => {
    for (const k of CONTENT_ES.work.cases) {
      expect(all).toContain(k.title);
      for (const p of k.paragraphs) expect(all).toContain(p);
    }
  });

  it('pinta el dato principal con el acento y separa el stack en una lista', () => {
    const proof = file.lines.flat().find((t) => t.text === "'1.050 ítems, 0 fallos'");
    expect(proof?.kind).toBe('accent');
    expect(all).toContain("stack: ['FastAPI', 'PostgreSQL con seguridad a nivel de fila'");
  });

  it('lista los trabajos menores con su descripción', () => {
    for (const m of CONTENT_ES.work.also) {
      expect(all).toContain(m.title);
      expect(all).toContain(m.text);
    }
  });
});
