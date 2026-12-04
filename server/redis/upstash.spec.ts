import { describe, expect, it } from 'vitest';
import { RedisError } from './redis';
import { upstashRedis } from './upstash';

/** fetch falso: anota cada llamada y responde con lo que diga la prueba. */
function fakeFetch(reply: (path: string, body: unknown) => unknown, status = 200) {
  const calls: Array<{ url: string; body: unknown; auth: string | null }> = [];
  const fn = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body));
    calls.push({ url, body, auth: new Headers(init?.headers).get('authorization') });
    return new Response(JSON.stringify(reply(new URL(url).pathname, body)), { status });
  }) as typeof fetch;
  return { fn, calls };
}

const config = { url: 'https://redis.example', token: 'secreto' };

describe('upstashRedis', () => {
  it('manda cada comando como arreglo JSON con el token', async () => {
    const { fn, calls } = fakeFetch(() => ({ result: 'valor' }));
    const redis = upstashRedis(config, fn);
    expect(await redis.get('k')).toBe('valor');
    expect(calls[0]).toEqual({ url: 'https://redis.example', body: ['GET', 'k'], auth: 'Bearer secreto' });
  });

  it('INCR y EXPIRE van juntos en una transacción', async () => {
    const { fn, calls } = fakeFetch(() => [{ result: 4 }, { result: 1 }]);
    expect(await upstashRedis(config, fn).incr('k', 60)).toBe(4);
    expect(calls[0].url).toBe('https://redis.example/multi-exec');
    expect(calls[0].body).toEqual([
      ['INCR', 'k'],
      ['EXPIRE', 'k', 60],
    ]);
  });

  it('SET NX EX devuelve si creó la clave', async () => {
    const created = fakeFetch(() => ({ result: 'OK' }));
    expect(await upstashRedis(config, created.fn).setNx('k', 'v', 30)).toBe(true);
    expect(created.calls[0].body).toEqual(['SET', 'k', 'v', 'NX', 'EX', 30]);
    const existed = fakeFetch(() => ({ result: null }));
    expect(await upstashRedis(config, existed.fn).setNx('k', 'v', 30)).toBe(false);
  });

  it('un error de Redis, un status malo o la red caída lanzan RedisError', async () => {
    await expect(upstashRedis(config, fakeFetch(() => ({ error: 'ERR' })).fn).get('k')).rejects.toBeInstanceOf(RedisError);
    await expect(upstashRedis(config, fakeFetch(() => ({}), 500).fn).get('k')).rejects.toBeInstanceOf(RedisError);
    const offline = (async () => {
      throw new TypeError('fetch failed');
    }) as typeof fetch;
    await expect(upstashRedis(config, offline).get('k')).rejects.toBeInstanceOf(RedisError);
  });
});
