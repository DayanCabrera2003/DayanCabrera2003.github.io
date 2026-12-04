// Caracteres del fondo: los de un archivo de código cualquiera, para que parezca código borroso.
export const NOISE_CHARS = '01{}[]<>/\\=+*#;:._-$%&abcdefxyz';

/**
 * Campo de caracteres al azar. Recibe filas, columnas, el juego de caracteres y un generador
 * aleatorio inyectable para poder probarlo; devuelve el texto con un salto de línea por fila.
 */
export function noiseField(rows: number, cols: number, chars = NOISE_CHARS, rand: () => number = Math.random): string {
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) line += chars[Math.floor(rand() * chars.length)];
    lines.push(line);
  }
  return lines.join('\n');
}
