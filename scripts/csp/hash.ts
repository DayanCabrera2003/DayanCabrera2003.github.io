import { createHash } from 'node:crypto';

/**
 * Fuente CSP que autoriza un script en línea por su contenido.
 * Recibe el texto exacto entre <script> y </script>; devuelve "'sha256-<base64>'".
 * Se usa SHA-256 porque es el algoritmo que todos los navegadores aceptan en CSP.
 * Los saltos de línea CRLF y CR se pasan a LF porque el parser HTML los normaliza antes de que
 * el navegador calcule su propio hash; sin esto, un build con CRLF produciría un hash que no coincide.
 */
export function cspHash(content: string): string {
  const digest = createHash('sha256')
    .update(content.replace(/\r\n?/g, '\n'), 'utf8')
    .digest('base64');
  return `'sha256-${digest}'`;
}
