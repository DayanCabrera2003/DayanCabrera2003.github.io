/**
 * Calavera ASCII de la reacción a ataques. La usan la calavera de la terminal, la respuesta en
 * texto plano de /api y la página trampa (scripts/static-pages.spec.ts vigila que esa copia no se
 * desvíe). Simétrica sobre la columna 15; solo caracteres ASCII, que la fuente propia tiene todos.
 */
export const SKULL_ROWS: readonly string[] = [
  '         _,.-------.,_',
  '     ,;~\'             \'~;,',
  '   ,;                     ;,',
  '  ;                         ;',
  ' ,\'                         \',',
  ',;                           ;,',
  '; ;      .           .      ; ;',
  '| ;   ______       ______   ; |',
  '|  `/~"     ~" . "~     "~\\\'  |',
  '|  ~  ,-~~~^~, | ,~^~~~-,  ~  |',
  ' |   |   @@   }:{   @@   |   |',
  ' |   l       / | \\       !   |',
  ' .~  (__,.--" .^. "--.,__)  ~.',
  ' |     ---;\' / | \\ `;---     |',
  '  \\__.       \\/^\\/       .__/',
  '   V| \\                 / |V',
  '    | |T~\\___!___!___/~T| |',
  '    | |`IIII_I_I_I_IIII\'| |',
  '    |  \\,III I I I III,/  |',
  '     \\    `~~~~~~~~~\'    /',
  '       \\   .       .   /',
  '         \\.    ^    ./',
  '           ^~~~^~~~^',
];

// Con la boca abierta se insertan tres filas entre los dientes de arriba y los de abajo.
const UPPER_TEETH = SKULL_ROWS.findIndex((row) => row.includes('T~\\___'));
const GAP = '    | |                 | |';
const GAP_ROWS = 3;
const EYES = '@@';
const CLOSED_EYES = '**';

/** Un tramo de una fila: los ojos van aparte para pintarlos brillantes. */
export interface SkullPiece {
  text: string;
  eye: boolean;
}

/**
 * Filas de un cuadro de la animación. Recibe si la boca está abierta; devuelve cada fila partida
 * en tramos. Cerrada, agrega filas vacías al final para que el alto no cambie y nada salte.
 */
export function skullFrame(open: boolean): SkullPiece[][] {
  const rows = open
    ? [...SKULL_ROWS.slice(0, UPPER_TEETH + 1), ...Array(GAP_ROWS).fill(GAP), ...SKULL_ROWS.slice(UPPER_TEETH + 1)]
    : [...SKULL_ROWS, ...Array(GAP_ROWS).fill('')];
  return rows.map((row: string) =>
    row.split(EYES).flatMap((text, i) => (i === 0 ? [{ text, eye: false }] : [{ text: open ? EYES : CLOSED_EYES, eye: true }, { text, eye: false }])),
  );
}

/** El cuadro como texto plano, sin marcar los ojos: para curl y para la consola. */
export function skullText(open = false): string {
  return skullFrame(open)
    .map((pieces) => pieces.map((p) => p.text).join(''))
    .join('\n')
    .trimEnd();
}
