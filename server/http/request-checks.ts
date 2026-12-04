/**
 * Comprobaciones de transporte de una petición a /api/ask: tipo de contenido y origen. Son la
 * primera barrera y no reemplazan a los límites (un cliente puede falsificar el Origin), pero
 * cortan sin gastar nada a todo lo que no sale de la propia página.
 */

/** El cuerpo tiene que declararse JSON; el navegador lo hace con fetch y Content-Type explícito. */
export function isJson(request: Request): boolean {
  const type = request.headers.get('content-type') ?? '';
  return type.toLowerCase().split(';')[0].trim() === 'application/json';
}

/**
 * La petición viene de una página del mismo sitio. Recibe la petición; devuelve true si el
 * Origin coincide con el host al que llegó y, si el navegador manda Sec-Fetch-Site, es
 * same-origin.
 *
 * El host se toma de la cabecera Host, que en Vercel es el dominio por el que entró el visitante
 * (producción o vista previa), así que la misma regla sirve para los dos sin listar dominios.
 * Fuera de localhost se exige https.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    // Un Origin que no es una URL es un cliente armado a mano: se trata como origen ajeno.
    return false;
  }
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return parsed.host === host && (parsed.protocol === 'https:' || local);
}
