import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../src/app/core/config/site';

// Archivos estáticos que escriben el dominio a mano porque no pueden importar SITE_URL.
const STATIC_FILES = ['src/index.html', 'src/sitemap.xml', 'src/robots.txt', 'legacy-redirect/index.html'];
const OLD_DOMAIN = 'dayancabrera2003.github.io';

describe('dominio del sitio', () => {
  it('apunta a Vercel', () => {
    expect(SITE_URL).toBe('https://dayancabrera.vercel.app');
  });

  for (const file of STATIC_FILES) {
    it(`${file} usa SITE_URL y no el dominio viejo`, () => {
      const text = readFileSync(file, 'utf8');
      expect(text).toContain(SITE_URL);
      expect(text).not.toContain(OLD_DOMAIN);
    });
  }
});
