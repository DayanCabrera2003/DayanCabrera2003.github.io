import { NOISE_CHARS, noiseField } from './noise';

describe('noiseField', () => {
  it('arma filas del ancho pedido solo con los caracteres dados', () => {
    const rows = noiseField(3, 5).split('\n');
    expect(rows.length).toBe(3);
    expect(rows.every((r) => r.length === 5)).toBeTrue();
    expect([...rows.join('')].every((ch) => NOISE_CHARS.includes(ch))).toBeTrue();
  });

  it('usa el generador inyectado', () => {
    expect(noiseField(1, 3, 'ab', () => 0)).toBe('aaa');
  });
});
