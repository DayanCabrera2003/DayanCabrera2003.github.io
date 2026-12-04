import { SITE_URL } from '../../src/app/core/config/site';
import { SiteContent } from '../../src/app/core/content/content.types';
import { CROW_REST } from '../../src/app/ide/effects/crow/crow-art';

/**
 * Tarjeta en texto plano para quien hace curl a la portada: los mismos datos de ./whoami y de
 * contacto, sacados del contenido tipado (nada se escribe dos veces). Recibe el contenido en
 * inglés, que es el idioma por defecto del sitio, y el de español para la línea final.
 *
 * Sin colores ANSI: se lee igual en una terminal, redirigida a un archivo o en un navegador.
 */
export function curlCard(en: SiteContent, es: SiteContent): string {
  const t = en.terminal;
  const width = Math.max(...t.whoami.rows.map(([k]) => k.length)) + 2;
  const rows = t.whoami.rows.map(([k, v]) => `  ${k.padEnd(width)}${v}`);
  const links = en.contact.links
    .filter((l) => l.href.startsWith('https://'))
    .map((l) => `  ${l.label.toLowerCase().padEnd(width)}${l.href}`);
  // El cuervo de la barra de estado, con el nombre (primera fila de ./whoami), el rol y la frase.
  const header = [t.whoami.rows[0][1].toUpperCase(), en.ide.profile.role, `// ${en.ide.motto.latin}. — ${en.ide.motto.author}`];
  return [
    '',
    ...CROW_REST.map((row, i) => `  ${row}   ${header[i]}`.trimEnd()),
    '',
    ...rows,
    '',
    `  ${'email'.padEnd(width)}${en.contact.email}`,
    ...links,
    `  ${'cv'.padEnd(width)}${SITE_URL}/${en.contact.links[0].href}`,
    '',
    `  This is the curl version. The real one is an IDE with a terminal: ${SITE_URL}/`,
    '  ./ask needs a browser: /api only talks to the page.',
    `  ${es.ide.motto.translation} En español: ${SITE_URL}/es/`,
    '',
  ].join('\n');
}
