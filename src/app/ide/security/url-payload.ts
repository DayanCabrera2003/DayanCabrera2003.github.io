import { MAX_INPUT } from '../terminal/parser';

/**
 * Texto a revisar de una URL: los parámetros y el fragmento, decodificados. Recibe search y hash
 * tal como los da location; devuelve el texto limitado al mismo largo que la terminal.
 *
 * Se decodifica dos veces porque los escáneres codifican doble (%253C) para esquivar filtros. Una
 * secuencia mal formada no es un error: se revisa tal cual llegó.
 */
export function urlPayload(search: string, hash: string): string {
  let text = `${search.replace(/^\?/, '')} ${hash.replace(/^#/, '')}`.replace(/\+/g, ' ').slice(0, MAX_INPUT * 3);
  for (let i = 0; i < 2; i++) {
    try {
      text = decodeURIComponent(text);
    } catch {
      break;
    }
  }
  return text.trim().slice(0, MAX_INPUT);
}
