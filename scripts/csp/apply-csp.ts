import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildPolicy } from './csp-policy';
import { cspHash } from './hash';
import { executableInlineScripts } from './inline-scripts';
import { HEAD_RE, injectCspMeta } from './inject';

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Inserta en cada HTML de la carpeta una CSP con los hashes de sus propios scripts en línea.
 * Recibe la carpeta de salida del build; devuelve las rutas de los archivos modificados.
 *
 * El hash se calcula por archivo porque Angular genera scripts distintos en cada página
 * (el de arranque de la reproducción de eventos depende de los eventos que usa esa página).
 * Los HTML sin <head> se dejan intactos: no son páginas sino archivos como el de verificación
 * de Google Search Console, que además dejaría de validar si se modificara.
 * Una carpeta sin ninguna página es un error: significa que el build no corrió o cambió de lugar,
 * y desplegar así dejaría el sitio sin CSP.
 */
export async function applyCspToDir(dir: string): Promise<string[]> {
  const pages: string[] = [];
  for (const file of await htmlFiles(dir)) {
    const html = await readFile(file, 'utf8');
    if (!HEAD_RE.test(html)) continue;
    const hashes = executableInlineScripts(html).map(cspHash);
    await writeFile(file, injectCspMeta(html, buildPolicy(hashes)));
    pages.push(file);
  }
  if (pages.length === 0) throw new Error(`No hay ningún HTML con <head> en ${dir}.`);
  return pages;
}
