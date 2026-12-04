/**
 * Respuesta JSON de las funciones. Recibe el status, el cuerpo y cabeceras extra; devuelve la
 * Response. Por defecto no se guarda en ninguna caché: las respuestas de ./ask dependen del
 * visitante y de los contadores del momento.
 */
export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}
