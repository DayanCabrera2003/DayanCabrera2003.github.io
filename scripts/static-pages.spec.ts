import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { inlineEventHandlers } from './csp/inline-handlers';
import { executableInlineScripts } from './csp/inline-scripts';

// Páginas estáticas sueltas: se sirven sin Angular, así que nada las genera ni las revisa al
// compilar salvo esta prueba.
const PAGES = ['public/404.html'];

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
});
