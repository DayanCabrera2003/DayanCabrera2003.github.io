import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildPolicy } from './csp-policy';
import { cspHash } from './hash';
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
  const pages: string[] = [];
  for (const file of await htmlFiles(dir)) {
    const html = await readFile(file, 'utf8');
    const hashes = executableInlineScripts(html).map(cspHash);
    await writeFile(file, injectCspMeta(html, buildPolicy(hashes)));
    pages.push(file);
  }
  if (pages.length === 0) throw new Error(`No hay ningún HTML con <head> en ${dir}.`);
  return pages;
}
