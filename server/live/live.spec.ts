import { describe, expect, it } from 'vitest';
import { lastPush } from './github';
import { handleLive } from './handle-live';

const repos = [
  { name: 'secreto', pushed_at: '2026-12-04T12:00:00Z', private: true, fork: false },
  { name: 'un-fork', pushed_at: '2026-12-04T11:00:00Z', private: false, fork: true },
  { name: 'portfolio', pushed_at: '2026-12-04T10:00:00Z', private: false, fork: false, description: 'no sale' },
];

describe('lastPush', () => {
  it('devuelve solo nombre y fecha del repositorio público propio más reciente', async () => {
    let auth: string | null = 'sin llamar';
    const fetchFn = (async (_: unknown, init?: RequestInit) => {
      auth = new Headers(init?.headers).get('authorization');
      return Response.json(repos);
    }) as typeof fetch;
    expect(await lastPush(null, fetchFn)).toEqual({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' });
    expect(auth).toBeNull();
    await lastPush('token', fetchFn);
    expect(auth).toBe('Bearer token');
  });

  it('null si GitHub falla', async () => {
    expect(await lastPush(null, (async () => new Response('', { status: 403 })) as typeof fetch)).toBeNull();
  });
});

describe('handleLive', () => {
  const log = () => {};

  it('GET: 200 con caché de 10 minutos en la CDN', async () => {
    const response = await handleLive(new Request('https://x/api/live'), {
      lastPush: async () => ({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' }),
      log,
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=600');
    expect(await response.json()).toEqual({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' });
  });

  it('si GitHub falla o lanza: 502 con caché corta', async () => {
    for (const lp of [async () => null, async () => Promise.reject(new TypeError('red'))]) {
      const response = await handleLive(new Request('https://x/api/live'), { lastPush: lp, log });
      expect(response.status).toBe(502);
      expect(response.headers.get('cache-control')).toBe('public, s-maxage=60');
    }
  });

  it('otro método: calavera', async () => {
    const response = await handleLive(new Request('https://x/api/live', { method: 'POST' }), { lastPush: async () => null, log });
    expect(response.status).toBe(405);
    expect(response.headers.get('content-type')).toContain('text/plain');
  });
});
