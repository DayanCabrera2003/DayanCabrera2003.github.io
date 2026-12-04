import { json } from '../http/json';
import { skull } from '../http/skull';
import { Logger } from '../log';
import { LastPush } from '../../src/app/core/live/last-push';

export interface LiveDeps {
  lastPush: () => Promise<LastPush | null>;
  log: Logger;
}

// La CDN de Vercel guarda la respuesta 10 minutos y la sirve vieja mientras la renueva: GitHub
// recibe unas pocas llamadas por hora aunque el sitio tenga muchas visitas, y sin token alcanzan
// las 60 por hora de la API pública.
const CACHE_OK = 'public, s-maxage=600, stale-while-revalidate=3600';
// Un fallo se guarda solo un minuto para reintentar pronto.
const CACHE_FAIL = 'public, s-maxage=60';

/**
 * Atiende /api/live: el último push público de Dayan, { repo, fecha }. Recibe la petición y las
 * dependencias; devuelve la respuesta. Solo GET; si GitHub falla, 502 y el editor oculta el dato.
 */
export async function handleLive(request: Request, deps: LiveDeps): Promise<Response> {
  if (request.method !== 'GET') return skull(405);
  const start = Date.now();
  try {
    const push = await deps.lastPush();
    deps.log({ ruta: 'live', resultado: push ? 'ok' : 'sin-datos', ms: Date.now() - start });
    if (!push) return json(502, {}, { 'Cache-Control': CACHE_FAIL });
    return json(200, push, { 'Cache-Control': CACHE_OK });
  } catch (error) {
    deps.log({ ruta: 'live', resultado: 'error', ms: Date.now() - start, detalle: (error as Error).name });
    return json(502, {}, { 'Cache-Control': CACHE_FAIL });
  }
}
