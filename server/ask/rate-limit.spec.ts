import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRedis } from '../testing/memory-redis';
import { ipHash } from './ip-hash';
import { LIMITS } from './limits';
import { RateLimiter } from './rate-limit';

describe('RateLimiter', () => {
  let redis: MemoryRedis;
  let limiter: RateLimiter;

  beforeEach(() => {
    redis = new MemoryRedis();
    limiter = new RateLimiter(redis, 'test', '2026-12-04');
  });

  /** Reserva y libera la marca en curso, y borra la espera de 20 s, como si pasara el tiempo. */
  async function askAndFinish(ip: string) {
    const result = await limiter.reserveIp(ip);
    if (result === 'ok') await limiter.endInFlight(ip);
    redis.data.delete(`test:ask:wait:${ip}`);
    return result;
  }

  it('deja 3 preguntas por IP al día y rechaza la cuarta', async () => {
    expect(await askAndFinish('a')).toBe('ok');
    expect(await askAndFinish('a')).toBe('ok');
    expect(await askAndFinish('a')).toBe('ok');
    expect(await askAndFinish('a')).toBe('limite');
    expect(await limiter.ipRemaining('a')).toBe(0);
    expect(await askAndFinish('b')).toBe('ok');
  });

  it('exige 20 s entre preguntas de la misma IP', async () => {
    expect(await limiter.reserveIp('a')).toBe('ok');
    await limiter.endInFlight('a');
    expect(await limiter.reserveIp('a')).toBe('espera');
    expect(redis.ttls.get('test:ask:wait:a')).toBe(LIMITS.ipCooldownSeconds);
  });

  it('una sola petición en curso por IP, con expiración de red de seguridad', async () => {
    expect(await limiter.reserveIp('a')).toBe('ok');
    redis.data.delete('test:ask:wait:a');
    expect(await limiter.reserveIp('a')).toBe('espera');
    expect(redis.ttls.get('test:ask:busy:a')).toBe(LIMITS.inFlightSeconds);
    await limiter.endInFlight('a');
    expect(await limiter.reserveIp('a')).toBe('ok');
  });

  it('devolver el lugar de la IP la deja preguntar otra vez', async () => {
    for (let i = 0; i < 3; i++) await askAndFinish('a');
    await limiter.releaseIp('a');
    expect(await askAndFinish('a')).toBe('ok');
  });

  it('dos intentos de inyección bloquean la IP hasta mañana', async () => {
    expect(await limiter.recordInjection('a')).toBe(false);
    expect(await limiter.recordInjection('a')).toBe(true);
    expect(await askAndFinish('a')).toBe('limite');
    const tomorrow = new RateLimiter(redis, 'test', '2026-12-05');
    expect(await tomorrow.reserveIp('a')).toBe('ok');
  });

  it('el tope global no deja pasar más de 15 aunque lleguen 50 a la vez', async () => {
    const results = await Promise.all(Array.from({ length: 50 }, () => limiter.reserveGlobal()));
    expect(results.filter(Boolean)).toHaveLength(LIMITS.globalPerDay);
    expect(await limiter.globalUsed()).toBe(LIMITS.globalPerDay);
    await limiter.releaseGlobal();
    expect(await limiter.reserveGlobal()).toBe(true);
  });

  it('los contadores llevan el prefijo del entorno: Preview no gasta la cuota de producción', async () => {
    await limiter.reserveGlobal();
    const production = new RateLimiter(redis, 'production', '2026-12-04');
    expect(await production.globalUsed()).toBe(0);
  });

  it('la clave off apaga ./ask sin desplegar', async () => {
    expect(await limiter.isOff()).toBe(false);
    redis.data.set('test:ask:off', '1');
    expect(await limiter.isOff()).toBe(true);
  });
});

describe('ipHash', () => {
  it('es estable en el día, cambia de un día a otro y nunca contiene la IP', async () => {
    const redis = new MemoryRedis();
    const a = await ipHash(redis, 'test', '2026-12-04', '203.0.113.7');
    expect(await ipHash(redis, 'test', '2026-12-04', '203.0.113.7')).toBe(a);
    expect(await ipHash(redis, 'test', '2026-12-05', '203.0.113.7')).not.toBe(a);
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect([...redis.data.keys(), ...redis.data.values()].join(' ')).not.toContain('203.0.113.7');
  });
});
