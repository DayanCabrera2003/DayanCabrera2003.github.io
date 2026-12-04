import { RedisClient } from '../redis/redis';
import { LIMITS } from './limits';

/** Resultado de reservar el lugar de una IP. */
export type IpReservation = 'ok' | 'limite' | 'espera';

/**
 * Contadores y bloqueos de ./ask en Redis. Cada reserva es un INCR o un SET NX, atómicos en
 * Redis: con peticiones simultáneas nunca pasan más de las permitidas. Recibe Redis, el prefijo
 * del entorno y el día de Asunción; todas las claves llevan los dos.
 */
export class RateLimiter {
  constructor(
    private readonly redis: RedisClient,
    private readonly prefix: string,
    private readonly day: string,
  ) {}

  private key(...parts: string[]): string {
    return [this.prefix, 'ask', ...parts].join(':');
  }

  /**
   * Interruptor inmediato: si existe la clave <entorno>:ask:off, ./ask está en mantenimiento.
   * A diferencia de ASK_ENABLED, no exige volver a desplegar: se crea o se borra desde la
   * consola de Upstash.
   */
  async isOff(): Promise<boolean> {
    return (await this.redis.get(this.key('off'))) !== null;
  }

  /**
   * Reserva una pregunta para una IP: no bloqueada, sin otra petición en curso, con 20 s desde la
   * anterior y por debajo del tope diario. Recibe el hash de la IP; devuelve 'ok' o el motivo.
   * Si devuelve 'ok', la marca de "en curso" queda puesta y hay que liberarla con endInFlight.
   */
  async reserveIp(ip: string): Promise<IpReservation> {
    if ((await this.redis.get(this.key('block', this.day, ip))) !== null) return 'limite';
    const busy = this.key('busy', ip);
    if (!(await this.redis.setNx(busy, '1', LIMITS.inFlightSeconds))) return 'espera';
    if (!(await this.redis.setNx(this.key('wait', ip), '1', LIMITS.ipCooldownSeconds))) {
      await this.redis.del(busy);
      return 'espera';
    }
    const count = await this.redis.incr(this.key('ip', this.day, ip), LIMITS.dayKeySeconds);
    if (count > LIMITS.ipPerDay) {
      await this.redis.decr(this.key('ip', this.day, ip));
      await this.redis.del(busy);
      return 'limite';
    }
    return 'ok';
  }

  /** Devuelve el lugar de la IP: el modelo no llegó a responder o el tope global ya estaba lleno. */
  async releaseIp(ip: string): Promise<void> {
    await this.redis.decr(this.key('ip', this.day, ip));
  }

  /** Libera la marca de petición en curso. Se llama siempre al terminar, con éxito o con error. */
  async endInFlight(ip: string): Promise<void> {
    await this.redis.del(this.key('busy', ip));
  }

  /** Preguntas que le quedan hoy a la IP. */
  async ipRemaining(ip: string): Promise<number> {
    const used = Number((await this.redis.get(this.key('ip', this.day, ip))) ?? '0');
    return Math.max(0, LIMITS.ipPerDay - used);
  }

  /**
   * Anota un intento de inyección. El lugar de la IP ya quedó consumido al reservarlo; al
   * segundo intento del día la IP queda bloqueada hasta mañana. Devuelve true si la bloqueó.
   */
  async recordInjection(ip: string): Promise<boolean> {
    const attempts = await this.redis.incr(this.key('inj', this.day, ip), LIMITS.dayKeySeconds);
    if (attempts < LIMITS.injectionsToBlock) return false;
    await this.redis.setNx(this.key('block', this.day, ip), '1', LIMITS.dayKeySeconds);
    return true;
  }

  /** Reserva un lugar en el tope global del día. Devuelve false si ya estaba lleno. */
  async reserveGlobal(): Promise<boolean> {
    const count = await this.redis.incr(this.key('global', this.day), LIMITS.dayKeySeconds);
    if (count <= LIMITS.globalPerDay) return true;
    await this.redis.decr(this.key('global', this.day));
    return false;
  }

  /** Devuelve el lugar global: todos los modelos fallaron y la pregunta no se respondió. */
  async releaseGlobal(): Promise<void> {
    await this.redis.decr(this.key('global', this.day));
  }

  /** Preguntas ya usadas hoy entre todos, para ./status. */
  async globalUsed(): Promise<number> {
    return Math.min(LIMITS.globalPerDay, Number((await this.redis.get(this.key('global', this.day))) ?? '0'));
  }
}
