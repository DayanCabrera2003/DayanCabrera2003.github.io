import { AskStatus } from '../../src/app/core/ask/ask-contract';
import { json } from '../http/json';
import { AskDeps } from './deps';
import { asuncionDay } from './day';
import { LIMITS } from './limits';
import { RateLimiter } from './rate-limit';

/**
 * Estado de ./ask para ./status: abierto, cerrado (tope del día lleno) o mantenimiento, y cuántas
 * preguntas se usaron hoy entre todos. No mira la IP ni guarda nada.
 */
export async function askStatus(deps: AskDeps): Promise<Response> {
  const tope = LIMITS.globalPerDay;
  const status = (estado: AskStatus['estado'], usadas = 0): Response => json(200, { estado, usadas, tope } satisfies AskStatus);
  const { config, redis, chat } = deps;
  if (!config.askEnabled || !redis || !chat) return status('mantenimiento');
  try {
    const limiter = new RateLimiter(redis, config.keyPrefix, asuncionDay(deps.now()));
    if (await limiter.isOff()) return status('mantenimiento');
    const usadas = await limiter.globalUsed();
    return status(usadas >= tope ? 'cerrado' : 'abierto', usadas);
  } catch (error) {
    deps.log({ ruta: 'ask', resultado: 'estado-sin-redis', detalle: (error as Error).name });
    return status('mantenimiento');
  }
}
