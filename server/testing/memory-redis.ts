import { RedisClient, RedisError } from '../redis/redis';

/**
 * Redis en memoria para las pruebas. Cada operación es atómica como en Redis (JavaScript corre
 * de a una), así que sirve para probar peticiones concurrentes. Con down() simula una caída.
 * Las expiraciones se guardan pero no corren: las pruebas no dependen del reloj.
 */
export class MemoryRedis implements RedisClient {
  readonly data = new Map<string, string>();
  readonly ttls = new Map<string, number>();
  private broken = false;

  down(): void {
    this.broken = true;
  }

  private check(): void {
    if (this.broken) throw new RedisError('Redis caído (simulado)');
  }

  async get(key: string): Promise<string | null> {
    this.check();
    return this.data.get(key) ?? null;
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    this.check();
    const value = Number(this.data.get(key) ?? '0') + 1;
    this.data.set(key, String(value));
    this.ttls.set(key, ttlSeconds);
    return value;
  }

  async decr(key: string): Promise<number> {
    this.check();
    const value = Number(this.data.get(key) ?? '0') - 1;
    this.data.set(key, String(value));
    return value;
  }

  async setNx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    this.check();
    if (this.data.has(key)) return false;
    this.data.set(key, value);
    this.ttls.set(key, ttlSeconds);
    return true;
  }

  async del(key: string): Promise<void> {
    this.check();
    this.data.delete(key);
    this.ttls.delete(key);
  }
}
