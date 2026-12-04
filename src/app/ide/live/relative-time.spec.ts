import { relativeTime } from './relative-time';

describe('relativeTime', () => {
  const now = new Date('2026-12-04T15:00:00Z');

  it('elige la unidad más grande que entra, en el idioma de la página', () => {
    expect(relativeTime('2026-12-04T13:00:00Z', now, 'es')).toBe('hace 2 horas');
    expect(relativeTime('2026-12-04T13:00:00Z', now, 'en')).toBe('2 hours ago');
    expect(relativeTime('2026-12-01T15:00:00Z', now, 'en')).toBe('3 days ago');
    expect(relativeTime('2026-12-04T14:55:00Z', now, 'es')).toBe('hace 5 minutos');
  });

  it('menos de un minuto, o una fecha futura por relojes desfasados, es ahora', () => {
    expect(relativeTime('2026-12-04T14:59:40Z', now, 'en')).toBe('this minute');
    expect(relativeTime('2026-12-04T15:05:00Z', now, 'es')).toBe('este minuto');
  });
});
