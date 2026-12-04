import { AskRequest, MAX_QUESTION } from '../../src/app/core/ask/ask-contract';

// Caracteres de control (incluidos saltos de línea): la terminal no los produce, y dentro de la
// pregunta solo servirían para simular un mensaje nuevo ante el modelo.
const CONTROL = /[\u0000-\u001f\u007f]/g;

/**
 * Valida el cuerpo de /api/ask. Recibe el texto del cuerpo; devuelve la pregunta limpia y el
 * idioma, o null si no cumple el esquema. Solo se aceptan exactamente las claves pregunta e
 * idioma: un cuerpo con más cosas no salió de la terminal.
 */
export function parseAskRequest(body: string): AskRequest | null {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    // JSON inválido: no es la terminal. Se trata igual que cualquier otro cuerpo fuera de esquema.
    return null;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
  const keys = Object.keys(data).sort();
  if (keys.length !== 2 || keys[0] !== 'idioma' || keys[1] !== 'pregunta') return null;
  const { pregunta, idioma } = data as Record<string, unknown>;
  if (idioma !== 'es' && idioma !== 'en') return null;
  if (typeof pregunta !== 'string') return null;
  const clean = pregunta.replace(CONTROL, ' ').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length > MAX_QUESTION) return null;
  return { pregunta: clean, idioma };
}
