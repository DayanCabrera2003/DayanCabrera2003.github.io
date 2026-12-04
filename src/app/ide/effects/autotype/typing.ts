import { CodeFile } from '../../code-model/tokens';

/** Hasta dónde se ve el archivo mientras se teclea: líneas anteriores enteras y chars de la actual. */
export interface Reveal {
  line: number;
  chars: number;
}

/** Largo de cada línea en caracteres. Recibe el archivo; devuelve un número por línea. */
export function lineLengths(file: CodeFile): number[] {
  return file.lines.map((line) => line.reduce((n, token) => n + token.text.length, 0));
}

/**
 * Caracteres a teclear: los de todas las líneas más un salto por línea, para que las vacías
 * también lleven su instante.
 */
export function totalChars(lengths: readonly number[]): number {
  return lengths.reduce((n, len) => n + len + 1, 0);
}

/**
 * Caracteres tecleados a un tiempo dado. Se calcula por tiempo y no por cuadro para que dure lo
 * mismo en una pantalla de 60 Hz que en una de 144 Hz. Recibe el tiempo transcurrido, el total y
 * la duración; devuelve un entero entre 0 y el total.
 */
export function typedAt(elapsedMs: number, total: number, durationMs: number): number {
  if (durationMs <= 0) return total;
  return Math.max(0, Math.min(total, Math.floor((total * elapsedMs) / durationMs)));
}

/**
 * Convierte caracteres tecleados en línea y columna. Recibe los largos y lo tecleado; devuelve la
 * línea en curso y cuántos de sus caracteres ya se ven.
 */
export function revealAt(lengths: readonly number[], typed: number): Reveal {
  let left = typed;
  for (let line = 0; line < lengths.length; line++) {
    if (left <= lengths[line]) return { line, chars: left };
    left -= lengths[line] + 1;
  }
  const last = Math.max(0, lengths.length - 1);
  return { line: last, chars: lengths[last] ?? 0 };
}
