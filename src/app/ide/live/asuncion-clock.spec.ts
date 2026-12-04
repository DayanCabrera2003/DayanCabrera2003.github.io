import { NEUTRAL_TIME, asuncionTime, isAsleep } from './asuncion-clock';

describe('asuncion-clock', () => {
  it('da la hora de Asunción en formato de 24 horas', () => {
    // 2026-12-04 15:04:05 UTC es 12:04:05 en Asunción (UTC−3 todo el año desde 2024).
    expect(asuncionTime(new Date(Date.UTC(2026, 11, 4, 15, 4, 5)))).toBe('12:04:05');
    expect(asuncionTime(new Date(Date.UTC(2026, 11, 4, 3, 0, 0)))).toBe('00:00:00');
  });

  it('considera dormido entre la 1 y las 8, y nunca con el valor neutro', () => {
    expect(isAsleep('00:59:59')).toBeFalse();
    expect(isAsleep('01:00:00')).toBeTrue();
    expect(isAsleep('07:59:59')).toBeTrue();
    expect(isAsleep('08:00:00')).toBeFalse();
    expect(isAsleep(NEUTRAL_TIME)).toBeFalse();
  });
});
