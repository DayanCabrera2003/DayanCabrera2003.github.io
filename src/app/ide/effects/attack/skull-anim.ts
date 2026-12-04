// Cálculos puros de la animación de la calavera: el registro que se teclea con puntos y la risa.
// Sin temporizadores ni DOM, para probarlos sin esperar.

/** Cada cuánto avanza el registro: un punto por paso. */
export const TICK_MS = 55;
const DOTS = 8;
// Pasos de pausa después de cada resultado, antes de la línea siguiente.
const PAUSE_TICKS = 4;
const TICKS_PER_LINE = DOTS + PAUSE_TICKS;

/** Una comprobación del registro: qué se revisa, el resultado y una nota en gris opcional. */
export interface LogEntry {
  label: string;
  value: string;
  note?: string;
}

/** Una línea tal como se ve en un paso: los puntos que van y el resultado si ya llegó. */
export interface LogLine {
  label: string;
  dots: string;
  value: string | null;
  note: string | null;
}

/** Pasos que tarda el registro entero en teclearse. */
export function totalTicks(entries: number): number {
  return entries * TICKS_PER_LINE;
}

/**
 * Lo visible del registro en un paso. Recibe las comprobaciones y el número de paso; devuelve las
 * líneas que ya empezaron, cada una con sus puntos y, al completarlos, su resultado.
 */
export function logAt(entries: readonly LogEntry[], tick: number): LogLine[] {
  const lines: LogLine[] = [];
  entries.forEach((entry, i) => {
    const t = tick - i * TICKS_PER_LINE;
    if (t < 0) return;
    const complete = t >= DOTS;
    lines.push({
      label: entry.label,
      dots: '.'.repeat(Math.min(t, DOTS)),
      value: complete ? entry.value : null,
      note: complete ? (entry.note ?? null) : null,
    });
  });
  return lines;
}

/** La risa de un cuadro: la sílaba repetida de 3 a 7 veces, con exclamación en los impares. */
export function laughText(syllable: string, k: number): string {
  return syllable.repeat(3 + (k % 5)) + (k % 2 ? '!' : '');
}

/** Elige una versión del texto a partir de un número entre 0 y 1. */
export function pickVariant<T>(variants: readonly T[], seed: number): T {
  return variants[Math.min(variants.length - 1, Math.floor(seed * variants.length))];
}
