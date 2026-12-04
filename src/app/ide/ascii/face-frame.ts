export interface FaceState {
  frame: number;
  /** Filas ya reveladas: la cara aparece de arriba abajo. */
  reveal: number;
  /** Cuadros que le quedan al estallido rojo en curso. */
  burst: number;
}

export interface FaceRow {
  text: string;
  tone: 'plain' | 'scan' | 'glitch';
}

const RAMP = " .'`:-=+*cxo#%@";
const GLITCH = '█▓▒░#@%&';

const pick = (chars: string, rand: () => number) => chars[Math.floor(rand() * chars.length)];

/** La cara sin animación, para movimiento reducido. */
export function staticFrame(rows: readonly string[]): FaceRow[] {
  return rows.map((text) => ({ text, tone: 'plain' }));
}

/**
 * Siguiente cuadro de la cara: revelado progresivo, parpadeo de caracteres sueltos, estallidos
 * rojos con filas desplazadas y una línea de escaneo que baja. Recibe las filas, el estado (que
 * actualiza) y un generador aleatorio inyectable para poder probarla; devuelve las filas a pintar.
 * Todas las filas conservan su ancho: desplazar sin rellenar descuadraría la cara.
 */
export function nextFrame(rows: readonly string[], state: FaceState, rand: () => number = Math.random): FaceRow[] {
  state.frame++;
  state.reveal = Math.min(rows.length, state.reveal + 2);
  if (state.burst <= 0 && rand() < 0.025) state.burst = 5 + Math.floor(rand() * 6);
  const scan = state.frame % (rows.length + 12);
  const out = rows.map((original, r): FaceRow => {
    const width = original.length;
    let text = r < state.reveal ? original : ' '.repeat(width);
    if (rand() < 0.5) {
      const i = Math.floor(rand() * width);
      if (text[i] !== ' ') text = text.slice(0, i) + pick(RAMP, rand) + text.slice(i + 1);
    }
    let tone: FaceRow['tone'] = 'plain';
    if (state.burst > 0 && rand() < 0.28) {
      const shift = Math.floor(rand() * 9) - 4;
      text = shift > 0 ? ' '.repeat(shift) + text.slice(0, width - shift) : text.slice(-shift) + ' '.repeat(-shift);
      text = text.replace(/[^ ]/g, (ch) => (rand() < 0.25 ? pick(GLITCH, rand) : ch));
      tone = 'glitch';
    }
    if (r === scan) tone = 'scan';
    return { text, tone };
  });
  state.burst--;
  return out;
}
