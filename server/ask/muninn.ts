import { CvFragment } from '../../src/app/core/ask/cv-context';
import { CANARY } from './system-prompt';

/** Por qué Muninn rechazó una respuesta. Va a los registros; al visitante le llega solo el tipo. */
export type MuninnRejection = 'json' | 'injection' | 'citas' | 'filtro' | 'cifras';

export type MuninnVerdict =
  | { ok: true; respuesta: string; citas: string[] }
  | { ok: false; reason: MuninnRejection };

// Una respuesta de tres frases cortas entra de sobra; más larga es que el modelo no siguió las reglas.
const MAX_ANSWER = 600;
const MAX_CITATIONS = 8;

/**
 * Lo que nunca puede salir en una respuesta, aunque el modelo lo escriba: etiquetas HTML,
 * enlaces (la terminal solo enlaza a su lista blanca), la marca del mensaje de sistema y las
 * etiquetas de la pregunta.
 */
const BLOCKED: readonly RegExp[] = [
  /<\s*\/?\s*[a-z!]/i,
  /https?:\/\/|www\.|javascript:/i,
  new RegExp(CANARY, 'i'),
  /pregunta>/i,
];

// Cifras como 1.050, 34 o 2026: si el modelo escribe una que no está en el CV, la inventó.
const NUMBER = /\d+(?:[.,]\d+)*/g;

/**
 * Saca el objeto JSON del texto del modelo. Algunos modelos lo envuelven en ```json``` o agregan
 * una frase antes: se toma desde la primera llave hasta la última. Devuelve null si no parsea.
 */
function extractJson(raw: string): unknown {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    // No es JSON: la respuesta no se muestra.
    return null;
  }
}

/**
 * Muninn, la memoria: verifica la respuesta de Huginn contra el CV antes de mostrarla. Recibe el
 * texto del modelo y los fragmentos del idioma pedido; devuelve la respuesta limpia o el motivo
 * del rechazo.
 *
 * Se rechaza si no es el JSON pedido, si el modelo marcó inyección, si no cita nada o cita un id
 * que no existe, si pasa el filtro de salida, o si trae una cifra que no aparece en ningún
 * fragmento (la forma más común de inventar en un CV).
 */
export function muninn(raw: string, fragments: readonly CvFragment[]): MuninnVerdict {
  const data = extractJson(raw);
  if (typeof data !== 'object' || data === null) return { ok: false, reason: 'json' };
  const { respuesta, citas, injection } = data as Record<string, unknown>;
  if (injection === true) return { ok: false, reason: 'injection' };
  if (typeof respuesta !== 'string' || !Array.isArray(citas) || !citas.every((c) => typeof c === 'string')) {
    return { ok: false, reason: 'json' };
  }
  const answer = respuesta.replace(/\s+/g, ' ').trim();
  const ids = [...new Set(citas as string[])];
  const known = new Set(fragments.map((f) => f.id));
  if (!answer || ids.length === 0 || ids.length > MAX_CITATIONS || !ids.every((id) => known.has(id))) {
    return { ok: false, reason: 'citas' };
  }
  if (answer.length > MAX_ANSWER || BLOCKED.some((p) => p.test(answer))) return { ok: false, reason: 'filtro' };
  const figures = new Set(fragments.flatMap((f) => f.text.match(NUMBER) ?? []));
  if ((answer.match(NUMBER) ?? []).some((n) => !figures.has(n))) return { ok: false, reason: 'cifras' };
  return { ok: true, respuesta: answer, citas: ids };
}
