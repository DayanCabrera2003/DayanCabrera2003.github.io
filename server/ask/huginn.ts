import { ChatError, ChatFn } from './chat';
import { MODEL_LIMITS } from './limits';

export interface HuginnRequest {
  models: readonly string[];
  system: string;
  user: string;
}

/** Modelo que falló y por qué (status HTTP, 0 sin respuesta). Va a los registros, sin la pregunta. */
export interface ModelFailure {
  model: string;
  status: number;
}

export type HuginnResult =
  | { ok: true; model: string; text: string; ms: number; failures: ModelFailure[] }
  | { ok: false; ms: number; failures: ModelFailure[] };

export interface HuginnOptions {
  maxAttempts: number;
  perModelMs: number;
  totalMs: number;
  maxTokens: number;
  now: () => number;
}

const DEFAULTS: HuginnOptions = { ...MODEL_LIMITS, now: () => Date.now() };

// Con estos status otro modelo no ayuda: la clave es inválida o no tiene crédito.
const FATAL = new Set([401, 402, 403]);

/** Promesa que se rechaza cuando se aborta la señal: corta aunque el cliente de chat la ignore. */
function whenAborted(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(new ChatError(0, 'tiempo agotado')), { once: true });
  });
}

/**
 * Huginn, el pensamiento: redacta la respuesta probando la cadena de modelos en orden. Ante 429,
 * 5xx, otro error del proveedor o más de perModelMs, pasa al siguiente; como mucho maxAttempts
 * modelos y totalMs en total. Recibe la función de chat, el pedido y opciones (las pruebas usan
 * tiempos cortos); devuelve el texto y el modelo que respondió, o ok: false, y en los dos casos
 * los modelos que fallaron por el camino.
 */
export async function huginn(chat: ChatFn, request: HuginnRequest, options: Partial<HuginnOptions> = {}): Promise<HuginnResult> {
  const o = { ...DEFAULTS, ...options };
  const start = o.now();
  const failures: ModelFailure[] = [];
  for (const model of request.models.slice(0, o.maxAttempts)) {
    const left = o.totalMs - (o.now() - start);
    if (left <= 0) break;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(o.perModelMs, left));
    try {
      const call = { model, system: request.system, user: request.user, maxTokens: o.maxTokens, signal: controller.signal };
      const text = await Promise.race([chat(call), whenAborted(controller.signal)]);
      return { ok: true, model, text, ms: o.now() - start, failures };
    } catch (error) {
      const status = error instanceof ChatError ? error.status : 0;
      failures.push({ model, status });
      if (FATAL.has(status)) break;
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, ms: o.now() - start, failures };
}
