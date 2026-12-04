import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { skullText } from '../src/app/core/security/skull-art';
import { inlineEventHandlers } from './csp/inline-handlers';
import { executableInlineScripts } from './csp/inline-scripts';

// Páginas estáticas sueltas: se sirven sin Angular, así que nada las genera ni las revisa al
// compilar salvo esta prueba.
const PAGES = ['public/404.html', 'public/trap.html'];

/** Texto de un elemento <pre> por su clase, sin etiquetas y con las entidades decodificadas. */
function preText(html: string, className: string): string {
  const match = new RegExp(`<pre class="${className}">([\\s\\S]*?)</pre>`).exec(html);
  if (!match) throw new Error(`No hay <pre class="${className}">`);
  return match[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

describe('páginas estáticas', () => {
  for (const page of PAGES) {
    const html = readFileSync(page, 'utf8');

    it(`${page} no tiene scripts, estilos ni manejadores en línea: la CSP la cubre con 'self'`, () => {
      expect(executableInlineScripts(html)).toEqual([]);
      expect(inlineEventHandlers(html)).toEqual([]);
      expect(html).not.toMatch(/\sstyle="/);
    });

    it(`${page} usa rutas absolutas: se sirve también en /wp-admin/... y /no/existe/`, () => {
      const refs = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
      expect(refs.length).toBeGreaterThan(0);
      for (const ref of refs) expect(ref, ref).toMatch(/^\//);
    });

    it(`${page} no se indexa`, () => {
      expect(html).toMatch(/<meta name="robots" content="noindex/);
    });
  }

  it('la calavera de la trampa es la misma de skull-art.ts, cerrada y abierta', () => {
    const html = readFileSync('public/trap.html', 'utf8');
    expect(preText(html, 'trap__frame trap__frame--closed').trimEnd()).toBe(skullText(false));
    expect(preText(html, 'trap__frame trap__frame--open').trimEnd()).toBe(skullText(true));
  });

  it('la trampa nunca muestra la IP ni datos del navegador', () => {
    const html = readFileSync('public/trap.html', 'utf8') + readFileSync('public/page-path.js', 'utf8');
    expect(html).not.toMatch(/userAgent|x-forwarded|remoteAddress|\bip\s*[:=]/i);
  });
});
