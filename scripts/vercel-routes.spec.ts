import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Route {
  src?: string;
  status?: number;
  dest?: string;
  continue?: boolean;
  handle?: string;
  headers?: Record<string, string>;
}

interface Result {
  status: number;
  location?: string;
  file?: string;
  headers: Record<string, string>;
}

const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as { routes: Route[] };

// Archivos que existen en la salida del build; alcanza con los que usan las pruebas. Las funciones
// de api/ no están aquí: solo se llega a ellas por su regla explícita.
const FILES = new Set(['/index.html', '/es/index.html', '/assets/Dayan_Cabrera_Corvo_CV.pdf']);

/**
 * Busca el archivo que Vercel serviría para una ruta: el archivo exacto o el index.html de la carpeta.
 * Recibe la ruta pedida; devuelve la ruta del archivo o undefined si no existe.
 */
function findFile(path: string): string | undefined {
  if (FILES.has(path)) return path;
  const index = `${path.endsWith('/') ? path : `${path}/`}index.html`;
  return FILES.has(index) ? index : undefined;
}

/**
 * Recorre las reglas de vercel.json como lo hace Vercel, en orden y con la fase de archivos
 * (handle: filesystem) en su lugar. Recibe la ruta pedida; devuelve el status, el destino de la
 * redirección o el archivo servido, y las cabeceras acumuladas.
 *
 * Se simula en vez de probar contra Vercel porque el builder agrega por su cuenta un fallback
 * de Angular (/(.*) -> /index.html) que convierte cualquier URL inexistente en la portada con 200:
 * esta prueba vigila que nuestras reglas lo atajen antes.
 */
function resolve(path: string): Result {
  const headers: Record<string, string> = {};
  for (const route of config.routes) {
    if (route.handle === 'filesystem') {
      const file = findFile(path);
      if (file) return { status: 200, file, headers };
      continue;
    }
    const match = new RegExp(route.src!).exec(path);
    if (!match) continue;
    const routeHeaders = { ...route.headers };
    const location = routeHeaders['Location'];
    delete routeHeaders['Location'];
    Object.assign(headers, routeHeaders);
    // $1, $2... se reemplazan por los grupos capturados, en la redirección y en el destino.
    const fill = (template: string) => template.replace(/\$(\d)/g, (_, n: string) => match[Number(n)] ?? '');
    if (location !== undefined) return { status: route.status!, location: fill(location), headers };
    if (route.continue) continue;
    return { status: route.status ?? 200, file: route.dest && fill(route.dest), headers };
  }
  return { status: 404, headers };
}

describe('reglas de vercel.json', () => {
  it('sirve la portada y la versión en español', () => {
    expect(resolve('/')).toMatchObject({ status: 200, file: '/index.html' });
    expect(resolve('/es/')).toMatchObject({ status: 200, file: '/es/index.html' });
  });

  it('agrega la barra final a las rutas sin extensión', () => {
    expect(resolve('/es')).toMatchObject({ status: 308, location: '/es/' });
  });

  it('redirige los enlaces viejos con /portfolio a la misma ruta sin el prefijo', () => {
    expect(resolve('/portfolio')).toMatchObject({ status: 308, location: '/portfolio/' });
    expect(resolve('/portfolio/')).toMatchObject({ status: 308, location: '/' });
    expect(resolve('/portfolio/es/')).toMatchObject({ status: 308, location: '/es/' });
    expect(resolve('/portfolio/assets/Dayan_Cabrera_Corvo_CV.pdf')).toMatchObject({
      status: 308,
      location: '/assets/Dayan_Cabrera_Corvo_CV.pdf',
    });
  });

  it('responde 404 a las rutas que no existen en vez de servir la portada', () => {
    expect(resolve('/no-existe/')).toMatchObject({ status: 404 });
    expect(resolve('/no-existe.txt')).toMatchObject({ status: 404 });
  });

  it('agrega las cabeceras de seguridad a las páginas y a los 404', () => {
    for (const path of ['/', '/no-existe/']) {
      const { headers } = resolve(path);
      expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
      expect(headers['Strict-Transport-Security']).toBeDefined();
      expect(headers['X-Frame-Options']).toBe('DENY');
    }
  });

  it('lleva /api/ask y /api/live a sus funciones sin agregar la barra final', () => {
    expect(resolve('/api/ask')).toMatchObject({ status: 200, file: '/api/ask' });
    expect(resolve('/api/live')).toMatchObject({ status: 200, file: '/api/live' });
  });

  it('las funciones también llevan las cabeceras de seguridad', () => {
    expect(resolve('/api/ask').headers['X-Content-Type-Options']).toBe('nosniff');
  });

  it('cualquier otra ruta bajo /api es 404, no la portada ni otra función', () => {
    expect(resolve('/api/ask/')).toMatchObject({ status: 404 });
    expect(resolve('/api/config')).toMatchObject({ status: 404 });
    expect(resolve('/api/')).toMatchObject({ status: 404 });
  });
});
