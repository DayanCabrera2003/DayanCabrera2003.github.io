import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { CONTENT_EN } from '../src/app/core/content/content.en';
import { CONTENT_ES } from '../src/app/core/content/content.es';
import { curlCard } from './curl-card/card';

// Se ejecuta después de csp-hashes (ver el script "build" de package.json) y escribe curl.txt en la
// carpeta de salida. vercel.json se lo sirve a curl, Wget y HTTPie cuando piden la portada.
// Va dentro de una función por el mismo motivo que csp-hashes.ts: tsx lo compila como CommonJS.
async function main(): Promise<void> {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Uso: tsx scripts/curl-card.ts <carpeta-de-salida>');
    process.exit(1);
  }
  try {
    await writeFile(join(dir, 'curl.txt'), curlCard(CONTENT_EN, CONTENT_ES));
    console.log(`Tarjeta de curl escrita en ${dir}/curl.txt.`);
  } catch (error) {
    // Sin la tarjeta, curl recibiría un 404 por la regla de vercel.json: mejor que falle el build.
    console.error('No se pudo escribir curl.txt:', error);
    process.exit(1);
  }
}

void main();
