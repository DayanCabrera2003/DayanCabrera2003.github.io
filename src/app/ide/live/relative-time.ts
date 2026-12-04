import { Lang } from '../../core/content/content.types';

// Unidades de mayor a menor con su duración en segundos; se usa la primera que entra.
const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/**
 * Tiempo relativo en el idioma de la página ("hace 2 horas", "2 hours ago"). Recibe la fecha
 * ISO, el instante actual y el idioma; devuelve el texto. Se calcula en el navegador y no en el
 * servidor porque la respuesta de /api/live se guarda 10 minutos en la CDN.
 */
export function relativeTime(iso: string, now: Date, lang: Lang): string {
  const seconds = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  const format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return format.format(-Math.floor(seconds / size), unit);
  }
  return format.format(0, 'minute');
}
