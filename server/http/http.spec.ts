import { describe, expect, it } from 'vitest';
import { json } from './json';
import { readLimited } from './read-body';
import { isJson, isSameOrigin } from './request-checks';
import { skullText } from '../../src/app/core/security/skull-art';
import { skull } from './skull';

const req = (headers: Record<string, string>, body?: string) =>
  new Request('https://dayancabrera.vercel.app/api/ask', { method: 'POST', headers, body });

describe('comprobaciones de transporte', () => {
  it('acepta solo application/json, con o sin charset', () => {
    expect(isJson(req({ 'content-type': 'application/json' }))).toBe(true);
    expect(isJson(req({ 'content-type': 'application/json; charset=utf-8' }))).toBe(true);
    expect(isJson(req({ 'content-type': 'text/plain' }))).toBe(false);
    expect(isJson(req({}))).toBe(false);
  });

  it('acepta el mismo origen por https y rechaza el resto', () => {
    const host = 'dayancabrera.vercel.app';
    expect(isSameOrigin(req({ host, origin: `https://${host}` }))).toBe(true);
    expect(isSameOrigin(req({ host, origin: `https://${host}`, 'sec-fetch-site': 'same-origin' }))).toBe(true);
    expect(isSameOrigin(req({ host, origin: `https://${host}`, 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(isSameOrigin(req({ host, origin: 'https://evil.example' }))).toBe(false);
    expect(isSameOrigin(req({ host, origin: `http://${host}` }))).toBe(false);
    expect(isSameOrigin(req({ host, origin: 'null' }))).toBe(false);
    expect(isSameOrigin(req({ host }))).toBe(false);
  });

  it('en localhost admite http', () => {
    expect(isSameOrigin(req({ host: 'localhost:3000', origin: 'http://localhost:3000' }))).toBe(true);
  });
});

describe('readLimited', () => {
  it('devuelve el cuerpo si entra en el tope', async () => {
    expect(await readLimited(req({}, '{"a":1}'), 100)).toBe('{"a":1}');
  });

  it('corta un cuerpo más grande que el tope, aunque no declare Content-Length', async () => {
    expect(await readLimited(req({}, 'x'.repeat(5000)), 2048)).toBeNull();
  });

  it('rechaza por Content-Length sin leer el cuerpo', async () => {
    expect(await readLimited(req({ 'content-length': '999999' }, 'x'), 2048)).toBeNull();
  });
});

describe('respuestas', () => {
  it('json no se guarda en caché', async () => {
    const response = json(200, { a: 1 });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ a: 1 });
  });

  it('la calavera es texto plano', async () => {
    const response = skull(403);
    expect(response.status).toBe(403);
    expect(response.headers.get('content-type')).toContain('text/plain');
    const text = await response.text();
    expect(text).toContain('./contact');
    // La misma calavera de la terminal, no una copia aparte.
    expect(text).toContain(skullText());
  });
});
