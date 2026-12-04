import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../src/app/core/config/site';

const html = readFileSync('legacy-redirect/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

/** Ejecuta el script de la página con una ubicación falsa y devuelve a dónde redirige. */
function redirectFor(pathname: string, search = '', hash = ''): string {
  let target = '';
  const location = { pathname, search, hash, replace: (url: string) => (target = url) };
  runInNewContext(script, { location });
  return target;
}

describe('redirección desde github.io', () => {
  it('lleva la portada a la portada del sitio nuevo', () => {
    expect(redirectFor('/')).toBe(`${SITE_URL}/`);
  });

  it('conserva la ruta, la query y el fragmento', () => {
    expect(redirectFor('/es/', '?a=1', '#work')).toBe(`${SITE_URL}/es/?a=1#work`);
  });

  it('quita el prefijo /portfolio de los enlaces de CVs viejos', () => {
    expect(redirectFor('/portfolio/assets/Dayan_Cabrera_Corvo_CV.pdf')).toBe(
      `${SITE_URL}/assets/Dayan_Cabrera_Corvo_CV.pdf`,
    );
    expect(redirectFor('/portfolio')).toBe(`${SITE_URL}/`);
  });

  it('no confunde rutas que solo empiezan con las mismas letras', () => {
    expect(redirectFor('/portfolios')).toBe(`${SITE_URL}/portfolios`);
  });

  it('declara la canónica del sitio nuevo y no menciona el dominio viejo', () => {
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/">`);
    expect(html).not.toContain('dayancabrera2003.github.io');
  });
});
