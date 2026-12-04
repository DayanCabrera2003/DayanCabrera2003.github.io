import { looksLikeInjection, normalizeForPatterns } from './injection-patterns';

/**
 * Patrones de ataque comunes a la terminal, a la URL y a /api/ask. Viven en core para que el
 * navegador y el servidor usen exactamente los mismos.
 *
 * Buscan la sintaxis de un payload, no el tema: "¿sabe prevenir XSS?" no dispara nada y
 * "<script>" sí. Así una pregunta legítima sobre seguridad nunca recibe la calavera. Mismas
 * reglas que injection-patterns.ts: sin cuantificadores anidados y con distancias acotadas.
 */

export type AttackKind = 'xss' | 'sqli' | 'traversal' | 'template' | 'injection';

export interface AttackHit {
  kind: AttackKind;
  /** Lo que escribió el visitante, recortado. Se muestra siempre como texto, nunca como HTML. */
  payload: string;
}

/** Largo máximo del payload que se muestra: lo suficiente para reconocerlo. */
export const MAX_PAYLOAD = 60;

const PATTERNS: ReadonlyArray<readonly [AttackKind, RegExp]> = [
  ['xss', /<\s*\/?\s*(?:script|iframe|svg|img|object|embed)\b/],
  ['xss', /\bon(?:error|load|click|focus|blur|mouseover|mouseenter|animationstart|toggle|pointerover|begin)\s*=/],
  ['xss', /\bjavascript\s*:/],
  ['sqli', /'\s*(?:or|and)\s+(?:'[^']{0,10}'|\d{1,5})\s*=\s*(?:'[^']{0,10}'?|\d{1,5})/],
  ['sqli', /\bunion\s+(?:all\s+)?select\b/],
  ['sqli', /;\s*drop\s+table\b/],
  ['sqli', /'\s*;?\s*--(?:\s|$)/],
  ['traversal', /(?:\.\.[/\\]){2,}/],
  ['traversal', /\.\.[/\\](?:etc|proc|root|windows|\.env|\.git|\.ssh)\b/],
  ['traversal', /%2e%2e(?:%2f|%5c|\/)/],
  ['template', /\{\{\s*\d{1,4}\s*\*\s*\d{1,4}\s*\}\}/],
  ['template', /\$\{\s*\d{1,4}\s*\*\s*\d{1,4}\s*\}/],
];

/** Recorta el payload para mostrarlo: una línea, como mucho MAX_PAYLOAD caracteres y "…". */
export function shortPayload(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > MAX_PAYLOAD ? `${flat.slice(0, MAX_PAYLOAD - 1)}…` : flat;
}

/**
 * Busca un ataque en un texto. Recibe el texto ya limitado en largo (300 caracteres); devuelve el
 * tipo y el payload recortado, o null. La inyección de prompt va al final: si el texto trae además
 * un payload técnico, se nombra el técnico, que es más concreto.
 */
export function detectAttack(text: string): AttackHit | null {
  const normalized = normalizeForPatterns(text);
  const technical = PATTERNS.find(([, pattern]) => pattern.test(normalized));
  if (technical) return { kind: technical[0], payload: shortPayload(text) };
  return looksLikeInjection(text) ? { kind: 'injection', payload: shortPayload(text) } : null;
}
