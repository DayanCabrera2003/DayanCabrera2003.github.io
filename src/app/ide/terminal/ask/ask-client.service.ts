import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AskRequest, AskResponse, AskStatus, FAILURE_KINDS } from '../../../core/ask/ask-contract';

const ENDPOINT = '/api/ask';
// El servidor corta a los 20 s de modelo; esto deja margen para Redis y la red.
const TIMEOUT_MS = 25_000;

/** El cuerpo tiene la forma de una respuesta de /api/ask. Lo demás se trata como fallo de red. */
function isAskResponse(data: unknown): data is AskResponse {
  if (typeof data !== 'object' || data === null) return false;
  const d = data as Record<string, unknown>;
  if (d['tipo'] === 'respuesta') {
    return (
      typeof d['respuesta'] === 'string' &&
      Array.isArray(d['citas']) &&
      d['citas'].every((c) => typeof c === 'string') &&
      typeof d['restantes'] === 'number'
    );
  }
  return FAILURE_KINDS.includes(d['tipo'] as never);
}

function isAskStatus(data: unknown): data is AskStatus {
  if (typeof data !== 'object' || data === null) return false;
  const d = data as Record<string, unknown>;
  return ['abierto', 'cerrado', 'mantenimiento'].includes(d['estado'] as string) && typeof d['usadas'] === 'number' && typeof d['tope'] === 'number';
}

/**
 * Habla con /api/ask desde la terminal: POST para preguntar y GET para el estado. Devuelve el
 * resultado tipado, o null si no hubo respuesta válida (red caída, tiempo agotado, cuerpo
 * inesperado); la terminal lo muestra como "sin conexión". En el prerender no llama a nada.
 *
 * Usa fetch y no HttpClient: son dos llamadas, no hace falta registrar el proveedor HTTP ni su
 * caché de transferencia del prerender, y la respuesta nunca debe reutilizarse.
 */
@Injectable({ providedIn: 'root' })
export class AskClientService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  async ask(request: AskRequest): Promise<AskResponse | null> {
    const data = await this.call({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    return isAskResponse(data) ? data : null;
  }

  async status(): Promise<AskStatus | null> {
    const data = await this.call({ method: 'GET' });
    return isAskStatus(data) ? data : null;
  }

  private async call(init: RequestInit): Promise<unknown> {
    if (!this.browser) return null;
    try {
      const response = await fetch(ENDPOINT, { ...init, credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
      return await response.json();
    } catch (error) {
      // Sin datos del visitante: solo el tipo de fallo, para diagnosticar desde la consola.
      console.warn(`/api/ask no respondió: ${(error as Error).name}`);
      return null;
    }
  }
}
