import { AskFailureKind, AskResponse } from '../../src/app/core/ask/ask-contract';
import { cvContext } from '../../src/app/core/ask/cv-context';
import { CONTENT_EN } from '../../src/app/core/content/content.en';
import { CONTENT_ES } from '../../src/app/core/content/content.es';
import { detectAttack } from '../../src/app/core/security/attack-patterns';
import { json } from '../http/json';
import { readLimited } from '../http/read-body';
import { isJson, isSameOrigin } from '../http/request-checks';
import { skull } from '../http/skull';
import { Logger } from '../log';
import { RedisError } from '../redis/redis';
import { ChatFn } from './chat';
import { clientIp, ipGroup } from './client-ip';
import { AskDeps } from './deps';
import { askStatus } from './ask-status';
import { asuncionDay } from './day';
import { huginn } from './huginn';
import { ipHash } from './ip-hash';
import { LIMITS } from './limits';
import { muninn } from './muninn';
import { RateLimiter } from './rate-limit';
import { parseAskRequest } from './schema';
import { systemPrompt, userMessage } from './system-prompt';

// Fragmentos del CV por idioma: se calculan una vez por instancia, el contenido no cambia.
const FRAGMENTS = { es: cvContext(CONTENT_ES), en: cvContext(CONTENT_EN) };

// Status HTTP de cada motivo. La terminal lee el cuerpo y no el status; el status sirve para los
// registros y para que un cliente ajeno entienda que no hay nada que reintentar.
const STATUS: Record<AskFailureKind, number> = {
  injection: 400,
  limite: 429,
  espera: 429,
  cerrado: 429,
  mantenimiento: 503,
  'sin-respuesta': 200,
  error: 502,
  bot: 403,
};

function failure(tipo: AskFailureKind): Response {
  const body: AskResponse = { tipo };
  return json(STATUS[tipo], body);
}

/**
 * Atiende /api/ask. GET devuelve el estado para ./status; POST responde una pregunta. Recibe la
 * petición y las dependencias; devuelve la respuesta.
 *
 * El orden de las comprobaciones es el del diseño de seguridad y corta en el primer fallo:
 * interruptor, transporte (método, tipo, tamaño, origen), esquema, anti-bots, límites de la IP,
 * patrones de ataque, tope global, modelo y verificación. Lo barato y lo que no gasta cuota va primero.
 */
export async function handleAsk(request: Request, deps: AskDeps): Promise<Response> {
  if (request.method === 'GET') return askStatus(deps);
  if (request.method !== 'POST') return skull(405);

  // 1. Interruptor por variable de entorno, o falta la clave o Redis (por ejemplo en Preview).
  const { config, redis, chat, log } = deps;
  if (!config.askEnabled || !redis || !chat) return failure('mantenimiento');

  // 2 y 3. Transporte y esquema: lo que no sale de la terminal recibe la calavera.
  if (!isJson(request) || !isSameOrigin(request)) return skull(403);
  const body = await readLimited(request, LIMITS.maxBodyBytes);
  if (body === null) return skull(413);
  const ask = parseAskRequest(body);
  if (!ask) return skull(400);

  // 4. Anti-bots (Vercel BotID). Sin calavera: puede ser un humano con un bloqueador de scripts.
  // Si la verificación misma falla, se cierra como con Redis caído.
  if (deps.isBot) {
    try {
      if (await deps.isBot()) {
        log({ ruta: 'ask', resultado: 'bot' });
        return failure('bot');
      }
    } catch (error) {
      log({ ruta: 'ask', resultado: 'mantenimiento', detalle: `botid ${(error as Error).name}` });
      return failure('mantenimiento');
    }
  }

  const limiter = new RateLimiter(redis, config.keyPrefix, asuncionDay(deps.now()));
  let ip = '';
  try {
    // Interruptor inmediato en Redis (sin volver a desplegar).
    if (await limiter.isOff()) return failure('mantenimiento');
    ip = await ipHash(redis, config.keyPrefix, asuncionDay(deps.now()), ipGroup(clientIp(request)));

    // 5. Límites de la IP.
    const reservation = await limiter.reserveIp(ip);
    if (reservation !== 'ok') {
      log({ ruta: 'ask', resultado: reservation, ip: ip.slice(0, 8) });
      return failure(reservation);
    }

    try {
      return await answer(ask.pregunta, ask.idioma, ip, limiter, chat, deps);
    } finally {
      await releaseInFlight(limiter, ip, log);
    }
  } catch (error) {
    // Redis caído o con error: falla cerrado. Cualquier otro error es un fallo nuestro.
    const tipo: AskFailureKind = error instanceof RedisError ? 'mantenimiento' : 'error';
    log({ ruta: 'ask', resultado: tipo, ip: ip.slice(0, 8) || undefined, detalle: (error as Error).name });
    return failure(tipo);
  }
}

/** Pasos 6 a 9, con el lugar de la IP ya reservado. */
async function answer(
  question: string,
  lang: 'es' | 'en',
  ip: string,
  limiter: RateLimiter,
  chat: ChatFn,
  deps: AskDeps,
): Promise<Response> {
  const { log, config } = deps;
  const tag = ip.slice(0, 8);

  // 6. Patrones de ataque (los mismos que vigila la terminal: inyección de prompt, XSS, SQL...).
  // Consume la pregunta de la IP pero no llega al tope global.
  const attack = detectAttack(question);
  if (attack) {
    const blocked = await limiter.recordInjection(ip);
    log({ ruta: 'ask', resultado: 'injection', ip: tag, detalle: `patron ${attack.kind}${blocked ? ', bloqueada' : ''}` });
    return failure('injection');
  }

  // 7. Tope global. Si ya estaba lleno, se devuelve el lugar de la IP.
  if (!(await limiter.reserveGlobal())) {
    await limiter.releaseIp(ip);
    log({ ruta: 'ask', resultado: 'cerrado', ip: tag });
    return failure('cerrado');
  }

  // 8. Huginn redacta. Si todos los modelos fallan, se devuelven los dos lugares.
  const fragments = FRAGMENTS[lang];
  const draft = await huginn(chat, { models: config.models, system: systemPrompt(fragments, lang), user: userMessage(question) });
  const fallos = draft.failures.map((f) => `${f.model}:${f.status}`).join(',') || undefined;
  if (!draft.ok) {
    await limiter.releaseGlobal();
    await limiter.releaseIp(ip);
    log({ ruta: 'ask', resultado: 'error', ms: draft.ms, ip: tag, fallos });
    return failure('error');
  }

  // 9. Muninn verifica. El modelo ya se llamó: los lugares no se devuelven.
  const verdict = muninn(draft.text, fragments);
  if (!verdict.ok) {
    let detalle: string = verdict.reason;
    if (verdict.reason === 'injection' && (await limiter.recordInjection(ip))) detalle = 'injection, bloqueada';
    log({ ruta: 'ask', resultado: 'rechazada', modelo: draft.model, ms: draft.ms, ip: tag, fallos, detalle });
    return failure(verdict.reason === 'injection' ? 'injection' : 'sin-respuesta');
  }

  log({ ruta: 'ask', resultado: 'respuesta', modelo: draft.model, ms: draft.ms, ip: tag, fallos });
  const body: AskResponse = {
    tipo: 'respuesta',
    respuesta: verdict.respuesta,
    citas: verdict.citas,
    restantes: await limiter.ipRemaining(ip),
  };
  return json(200, body);
}

/**
 * Libera la marca de petición en curso. Si Redis falla aquí no se cambia la respuesta ya armada:
 * la marca expira sola en 30 s. Se registra para que se vea.
 */
async function releaseInFlight(limiter: RateLimiter, ip: string, log: Logger): Promise<void> {
  try {
    await limiter.endInFlight(ip);
  } catch (error) {
    log({ ruta: 'ask', resultado: 'en-curso-sin-liberar', ip: ip.slice(0, 8), detalle: (error as Error).name });
  }
}
