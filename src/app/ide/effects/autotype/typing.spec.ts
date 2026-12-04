import { CodeFile, comment, punct } from '../../code-model/tokens';
import { lineLengths, revealAt, totalChars, typedAt } from './typing';

describe('tecleo', () => {
  const file: CodeFile = {
    id: 'dayan.ts',
    language: 'TypeScript',
    lines: [[comment('// hola')], [], [punct('a'), punct('bc')]],
    defines: {},
  };

  it('mide cada línea sumando sus tokens', () => {
    expect(lineLengths(file)).toEqual([7, 0, 3]);
  });

  it('cuenta un salto por línea para que las vacías también lleven su instante', () => {
    expect(totalChars([7, 0, 3])).toBe(13);
  });

  it('avanza con el tiempo y no se pasa del total', () => {
    expect(typedAt(0, 100, 1000)).toBe(0);
    expect(typedAt(500, 100, 1000)).toBe(50);
    expect(typedAt(5000, 100, 1000)).toBe(100);
    expect(typedAt(10, 100, 0)).toBe(100);
  });

  it('convierte caracteres tecleados en línea y columna', () => {
    expect(revealAt([7, 0, 3], 0)).toEqual({ line: 0, chars: 0 });
    expect(revealAt([7, 0, 3], 7)).toEqual({ line: 0, chars: 7 });
    expect(revealAt([7, 0, 3], 8)).toEqual({ line: 1, chars: 0 });
    expect(revealAt([7, 0, 3], 10)).toEqual({ line: 2, chars: 1 });
    expect(revealAt([7, 0, 3], 99)).toEqual({ line: 2, chars: 3 });
  });
});
