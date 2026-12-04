import { fill, line, seg } from './term-line';

describe('term-line', () => {
  it('arma una línea de texto con segmentos y tonos', () => {
    const l = line(seg('hola', 'white'), seg(' mundo'));
    expect(l).toEqual({ kind: 'text', segs: [{ text: 'hola', tone: 'white' }, { text: ' mundo', tone: 'plain' }] });
  });

  it('reemplaza marcadores {clave} sin tocar los desconocidos', () => {
    expect(fill('{a}/{b} {c}', { a: 1, b: 'x' })).toBe('1/x {c}');
  });
});
