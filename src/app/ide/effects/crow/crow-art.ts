export type CrowPose = 'rest' | 'look';

export interface CrowRow {
  before: string;
  /** El ojo va aparte para poder pintarlo de rojo. Vacío en las filas sin ojo. */
  eye: string;
  after: string;
}

// Cuervo de perfil mirando hacia afuera (a la derecha), tres filas. 'o' marca el ojo.
// Es arte provisional: se acepta solo después de verlo renderizado con la fuente propia.
export const CROW_REST: readonly string[] = [
  '    __   ',
  ' __/ o\\> ',
  ' \\___/   ',
];

const EYE = 'o';
const CLOSED_EYE = '-';
const MIRROR: Record<string, string> = { '/': '\\', '\\': '/', '<': '>', '>': '<', '(': ')', ')': '(' };

/**
 * Refleja el arte de izquierda a derecha, cambiando cada carácter por su espejo. Así el cuervo
 * que mira a la terminal es exactamente el mismo dibujo, sin una segunda versión a mano.
 */
export function mirror(rows: readonly string[]): string[] {
  return rows.map((row) => [...row].reverse().map((ch) => MIRROR[ch] ?? ch).join(''));
}

export const CROW_LOOK: readonly string[] = mirror(CROW_REST);

/**
 * Filas a pintar. Recibe la pose y si está parpadeando; devuelve cada fila partida alrededor del
 * ojo.
 */
export function crowRows(pose: CrowPose, blinking: boolean): CrowRow[] {
  const art = pose === 'look' ? CROW_LOOK : CROW_REST;
  return art.map((row) => {
    const i = row.indexOf(EYE);
    if (i < 0) return { before: row, eye: '', after: '' };
    return { before: row.slice(0, i), eye: blinking ? CLOSED_EYE : EYE, after: row.slice(i + 1) };
  });
}
