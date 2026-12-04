import { SKULL_ROWS, skullFrame, skullText } from './skull-art';

const joined = (open: boolean) => skullFrame(open).map((pieces) => pieces.map((p) => p.text).join(''));

describe('skull-art', () => {
  it('es simétrica sobre la columna 15', () => {
    const MIRROR: Record<string, string> = { '/': '\\', '\\': '/', '(': ')', ')': '(', '{': '}', '}': '{', '`': "'", "'": '`', ',': ',' };
    for (const row of SKULL_ROWS) {
      const left = row.slice(0, 15);
      const right = row.padEnd(31).slice(16);
      const mirrored = [...right].reverse().map((ch) => MIRROR[ch] ?? ch).join('');
      // Solo se compara la silueta: dónde hay tinta y dónde no.
      expect([...left].map((c) => c === ' ')).withContext(row).toEqual([...mirrored].map((c) => c === ' '));
    }
  });

  it('abierta o cerrada tiene el mismo alto, y abrir separa los dientes', () => {
    expect(skullFrame(true).length).toBe(skullFrame(false).length);
    const open = joined(true);
    const upper = open.findIndex((r) => r.includes('T~\\___'));
    expect(open[upper + 1].trim()).toBe('| |                 | |');
    expect(open[upper + 4]).toContain('IIII');
  });

  it('marca los dos ojos, abiertos o cerrados', () => {
    const eyes = (open: boolean) => skullFrame(open).flat().filter((p) => p.eye).map((p) => p.text);
    expect(eyes(true)).toEqual(['@@', '@@']);
    expect(eyes(false)).toEqual(['**', '**']);
  });

  it('en texto plano es la calavera tal cual, sin líneas vacías al final', () => {
    expect(skullText().split('\n')).toEqual(joined(false).slice(0, SKULL_ROWS.length).map((r) => r));
    expect(skullText()).toContain('}:{');
  });
});
