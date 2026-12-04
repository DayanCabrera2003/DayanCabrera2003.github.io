import { createHash } from 'node:crypto';

/**
 * Fuente CSP que autoriza un script en línea por su contenido.
 * Recibe el texto exacto entre <script> y </script>; devuelve "'sha256-<base64>'".
 * Se usa SHA-256 porque es el algoritmo que todos los navegadores aceptan en CSP.
 */
export function cspHash(content: string): string {
  const digest = createHash('sha256').update(content, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}
