import { skullText } from '../../src/app/core/security/skull-art';

// Calavera para quien llama a /api desde fuera de la interfaz (curl, scripts, escáneres): la misma
// de la terminal. Es texto plano a propósito: no hay nada que renderizar ni que ejecutar, y quien
// usa curl la lee tal cual en su terminal.
const SKULL = [
  skullText(),
  '',
  'Esta API solo responde a la terminal de la página. / This API only talks to the page terminal.',
  'Si te gusta romper sistemas, hablemos: ./contact / If you enjoy breaking systems: ./contact',
  '',
].join('\n');

/**
 * Respuesta para peticiones con método, tipo, tamaño u origen inválidos. Recibe el status;
 * devuelve la calavera en texto plano. Nunca repite lo que mandó el cliente ni da detalles del
 * motivo: no ayuda a quien prueba a ciegas.
 */
export function skull(status: number): Response {
  return new Response(SKULL, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
