import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// La fecha de última modificación aparece en dos archivos que se editan a mano: el sitemap (para
// los buscadores) y el JSON-LD de index.html (dateModified). Esta prueba los mantiene iguales.
const sitemap = readFileSync('src/sitemap.xml', 'utf8');
const index = readFileSync('src/index.html', 'utf8');
const robots = readFileSync('src/robots.txt', 'utf8');

describe('archivos de SEO', () => {
  const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);

  it('el sitemap tiene las dos páginas con la misma fecha válida', () => {
    expect(lastmods).toHaveLength(2);
    expect(new Set(lastmods).size).toBe(1);
    expect(lastmods[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(lastmods[0]))).toBe(false);
  });

  it('dateModified del JSON-LD es la fecha del sitemap', () => {
    expect(index).toContain(`"dateModified": "${lastmods[0]}"`);
  });

  it('ni el sitemap ni robots.txt anuncian la trampa ni la página 404', () => {
    for (const text of [sitemap, robots]) {
      expect(text).not.toContain('trap');
      expect(text).not.toContain('404');
    }
  });
});
