import { laughText, logAt, pickVariant, totalTicks } from './skull-anim';

const ENTRIES = [
  { label: 'analizando payload', value: '"<script>"', note: '· un clásico' },
  { label: 'innerHTML en este sitio', value: '0' },
];

describe('skull-anim', () => {
  it('teclea los puntos y después el resultado, una línea tras otra', () => {
    expect(logAt(ENTRIES, 0)).toEqual([{ label: 'analizando payload', dots: '', value: null, note: null }]);
    expect(logAt(ENTRIES, 5)[0].dots).toBe('.....');
    expect(logAt(ENTRIES, 8)[0]).toEqual({ label: 'analizando payload', dots: '........', value: '"<script>"', note: '· un clásico' });
    expect(logAt(ENTRIES, 11).length).toBe(1);
    expect(logAt(ENTRIES, 12).length).toBe(2);
  });

  it('al final están todas las líneas completas', () => {
    const lines = logAt(ENTRIES, totalTicks(ENTRIES.length));
    expect(lines.map((l) => l.value)).toEqual(['"<script>"', '0']);
    expect(lines[1].note).toBeNull();
  });

  it('la risa cambia de largo y alterna la exclamación', () => {
    expect(laughText('JA', 0)).toBe('JAJAJA');
    expect(laughText('JA', 1)).toBe('JAJAJAJA!');
    expect(laughText('HA', 4)).toBe('HAHAHAHAHAHAHA');
  });

  it('elige cada versión según el número, sin salirse de la lista', () => {
    expect(pickVariant(['a', 'b'], 0)).toBe('a');
    expect(pickVariant(['a', 'b'], 0.99)).toBe('b');
    expect(pickVariant(['a', 'b'], 1)).toBe('b');
  });
});
