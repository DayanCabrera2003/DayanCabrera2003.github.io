import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildPolicy } from './csp-policy';
import { cspHash } from './hash';
import { inlineEventHandlers } from './inline-handlers';
import { executableInlineScripts } from './inline-scripts';
import { injectCspMeta } from './inject';

// Archivos de verificación de Google Search Console (google<hex>.html): no son páginas y
// modificarlos haría fallar la verificación del sitio.
const GOOGLE_VERIFICATION_RE = /^google[0-9a-f]+\.html$/;

/**
 * Lista los archivos HTML de una carpeta y sus subcarpetas, sin los de verificación de Google.
 * Recibe la ruta de la carpeta; devuelve las rutas completas de los archivos encontrados.
 */
async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter(
      (entry) =>
        entry.isFile() && entry.name.endsWith('.html') && !GOOGLE_VERIFICATION_RE.test(entry.name),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Inserta en cada HTML de la carpeta una CSP con los hashes de sus propios scripts en línea.
 * Recibe la carpeta de salida del build; devuelve las rutas de los archivos modificados.
 *
 * El hash se calcula por archivo porque Angular genera scripts distintos en cada página
 * (el de arranque de la reproducción de eventos depende de los eventos que usa esa página).
 * Solo se omiten los archivos de verificación de Google Search Console, por nombre. Cualquier otro
 * HTML sin <head> hace fallar el build: omitirlo en silencio desplegaría una página sin CSP.
 * Una carpeta sin ninguna página es un error: significa que el build no corrió o cambió de lugar,
 * y desplegar así dejaría el sitio sin CSP.
 */
export async function applyCspToDir(dir: string): Promise<string[]> {
  // Primero se prepara el HTML nuevo de todas las páginas en memoria y solo después se escribe:
  // si una página falla, dist no queda a medias, con unas páginas con CSP y otras sin ella.
  const updated = new Map<string, string>();
  for (const file of await htmlFiles(dir)) {
    const html = await readFile(file, 'utf8');
    // Un hash no puede autorizar un manejador en línea (onload, onclick...): la política lo bloquearía
    // en el navegador sin avisar. Por ejemplo, inlineCritical de Angular agrega
    // onload="this.media='all'" a los <link> de estilos. Es mejor fallar aquí que desplegar roto.
    const handlers = inlineEventHandlers(html);
    if (handlers.length > 0) {
      throw new Error(
        `${file} tiene manejadores de eventos en línea que la CSP bloquearía: ${handlers.join(', ')}.`,
      );
    }
    const hashes = executableInlineScripts(html).map(cspHash);
    updated.set(file, injectCspMeta(html, buildPolicy(hashes)));
  }
  if (updated.size === 0) throw new Error(`No hay ningún HTML con <head> en ${dir}.`);
  for (const [file, html] of updated) await writeFile(file, html);
  return [...updated.keys()];
}
