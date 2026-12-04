import { describe, expect, it } from 'vitest';
import { ChatCall, ChatError, ChatFn } from './chat';
import { huginn } from './huginn';
import { openRouterChat } from './openrouter';

const request = { models: ['a:free', 'b:free', 'c:free', 'd:free'], system: 'sistema', user: '<pregunta>hola</pregunta>' };
const fast = { perModelMs: 30, totalMs: 200 };

/** Chat falso: cada modelo hace lo que diga el mapa ('ok', un status o 'cuelga'). */
function fakeChat(behaviour: Record<string, 'ok' | number | 'cuelga'>) {
  const tried: string[] = [];
  const chat: ChatFn = async ({ model }: ChatCall) => {
    tried.push(model);
    const b = behaviour[model];
    if (b === 'ok') return `respuesta de ${model}`;
    if (b === 'cuelga') return new Promise<string>(() => {});
    throw new ChatError(b, `status ${b}`);
  };
  return { chat, tried };
}

describe('huginn', () => {
  it('responde con el primer modelo si funciona', async () => {
    const { chat, tried } = fakeChat({ 'a:free': 'ok' });
    expect(await huginn(chat, request, fast)).toMatchObject({ ok: true, model: 'a:free', text: 'respuesta de a:free', failures: [] });
    expect(tried).toEqual(['a:free']);
  });

  it('ante 429, 5xx o tiempo agotado pasa al siguiente modelo', async () => {
    const { chat, tried } = fakeChat({ 'a:free': 429, 'b:free': 'cuelga', 'c:free': 'ok' });
    const result = await huginn(chat, request, fast);
    expect(result).toMatchObject({ ok: true, model: 'c:free' });
    expect(result.failures).toEqual([
      { model: 'a:free', status: 429 },
      { model: 'b:free', status: 0 },
    ]);
    expect(tried).toEqual(['a:free', 'b:free', 'c:free']);
  });

  it('prueba como mucho 3 modelos', async () => {
    const { chat, tried } = fakeChat({ 'a:free': 503, 'b:free': 502, 'c:free': 500, 'd:free': 'ok' });
    expect(await huginn(chat, request, fast)).toMatchObject({ ok: false });
    expect(tried).toEqual(['a:free', 'b:free', 'c:free']);
  });

  it('respeta el tiempo total aunque queden modelos', async () => {
    const { chat, tried } = fakeChat({ 'a:free': 'cuelga', 'b:free': 'cuelga', 'c:free': 'ok' });
    expect(await huginn(chat, request, { perModelMs: 40, totalMs: 60 })).toMatchObject({ ok: false });
    expect(tried).toEqual(['a:free', 'b:free']);
  });

  it('con la clave inválida o sin crédito no sigue probando', async () => {
    const { chat, tried } = fakeChat({ 'a:free': 402, 'b:free': 'ok' });
    expect(await huginn(chat, request, fast)).toMatchObject({ ok: false });
    expect(tried).toEqual(['a:free']);
  });
});

describe('openRouterChat', () => {
  it('manda el modelo, los mensajes, el tope de tokens y las cabeceras de la app', async () => {
    let sent: { url: string; init: RequestInit } | undefined;
    const fetchFn = (async (url: string | URL | Request, init?: RequestInit) => {
      sent = { url: String(url), init: init! };
      return Response.json({ choices: [{ message: { content: ' {"respuesta":"x"} ' } }] });
    }) as typeof fetch;
    const chat = openRouterChat('clave', fetchFn);
    const text = await chat({ model: 'a:free', system: 's', user: 'u', maxTokens: 300, signal: new AbortController().signal });
    expect(text).toBe('{"respuesta":"x"}');
    expect(sent!.url).toBe('https://openrouter.ai/api/v1/chat/completions');
    const headers = new Headers(sent!.init.headers);
    expect(headers.get('authorization')).toBe('Bearer clave');
    expect(headers.get('http-referer')).toBe('https://dayancabrera.vercel.app');
    expect(JSON.parse(String(sent!.init.body))).toMatchObject({
      model: 'a:free',
      max_tokens: 300,
      messages: [
        { role: 'system', content: 's' },
        { role: 'user', content: 'u' },
      ],
    });
  });

  it('convierte un status malo o una respuesta vacía en ChatError', async () => {
    const status = openRouterChat('clave', (async () => new Response('{}', { status: 429 })) as typeof fetch);
    const empty = openRouterChat('clave', (async () => Response.json({ choices: [{ message: { content: '' } }] })) as typeof fetch);
    const call = { model: 'a', system: 's', user: 'u', maxTokens: 300, signal: new AbortController().signal };
    await expect(status(call)).rejects.toMatchObject({ status: 429 });
    await expect(empty(call)).rejects.toBeInstanceOf(ChatError);
  });
});
