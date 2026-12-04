import { TestBed } from '@angular/core/testing';
import { AskClientService } from './ask-client.service';

describe('AskClientService', () => {
  let client: AskClientService;
  let fetchSpy: jasmine.Spy<typeof fetch>;

  beforeEach(() => {
    client = TestBed.inject(AskClientService);
    fetchSpy = spyOn(window, 'fetch');
    spyOn(console, 'warn');
  });

  it('pregunta por POST con JSON y devuelve la respuesta', async () => {
    const answer = { tipo: 'respuesta', respuesta: 'r', citas: ['work.immuna'], restantes: 2 };
    fetchSpy.and.resolveTo(Response.json(answer));
    expect(await client.ask({ pregunta: '¿qué hizo?', idioma: 'es' })).toEqual(answer as never);
    const [url, init] = fetchSpy.calls.mostRecent().args;
    expect(url).toBe('/api/ask');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('content-type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual({ pregunta: '¿qué hizo?', idioma: 'es' });
  });

  it('un motivo sin respuesta llega tal cual, aunque el status sea de error', async () => {
    fetchSpy.and.resolveTo(Response.json({ tipo: 'limite' }, { status: 429 }));
    expect(await client.ask({ pregunta: 'x', idioma: 'en' })).toEqual({ tipo: 'limite' });
  });

  it('red caída, cuerpo que no es JSON o con otra forma: null', async () => {
    fetchSpy.and.rejectWith(new TypeError('Failed to fetch'));
    expect(await client.ask({ pregunta: 'x', idioma: 'es' })).toBeNull();
    fetchSpy.and.resolveTo(new Response('calavera', { status: 403 }));
    expect(await client.ask({ pregunta: 'x', idioma: 'es' })).toBeNull();
    fetchSpy.and.resolveTo(Response.json({ tipo: 'otra-cosa' }));
    expect(await client.ask({ pregunta: 'x', idioma: 'es' })).toBeNull();
  });

  it('el estado se pide por GET', async () => {
    fetchSpy.and.resolveTo(Response.json({ estado: 'abierto', usadas: 3, tope: 15 }));
    expect(await client.status()).toEqual({ estado: 'abierto', usadas: 3, tope: 15 });
    expect(fetchSpy.calls.mostRecent().args[1]?.method).toBe('GET');
  });
});
