import { SITE_URL } from '../../src/app/core/config/site';
import { ChatError, ChatFn } from './chat';

const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

interface Completion {
  choices?: Array<{ message?: { content?: string | null } }>;
}

/**
 * Cliente de chat de OpenRouter con fetch, sin SDK: es un solo POST. Recibe la clave y,
 * para las pruebas, el fetch a usar; devuelve una ChatFn.
 *
 * - HTTP-Referer y X-OpenRouter-Title identifican al portafolio en OpenRouter; no llevan nada
 *   del visitante.
 * - response_format json_object pide JSON a los modelos que lo admiten; Muninn lo valida igual.
 * - reasoning effort none: los modelos elegidos razonan solo si se les pide, y el razonamiento
 *   gasta del mismo tope de tokens, que con 300 dejaría la respuesta vacía.
 * - temperatura baja: se busca repetir el CV, no creatividad.
 */
export function openRouterChat(apiKey: string, fetchFn: typeof fetch = fetch): ChatFn {
  return async ({ model, system, user, maxTokens, signal }) => {
    let response: Response;
    try {
      response = await fetchFn(ENDPOINT, {
        method: 'POST',
        signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': SITE_URL,
          'X-OpenRouter-Title': 'Dayan Cabrera Corvo, portfolio',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          max_tokens: maxTokens,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          reasoning: { effort: 'none' },
        }),
      });
    } catch (error) {
      // Red caída o tiempo agotado (el AbortSignal de Huginn). Sin status: se prueba otro modelo.
      throw new ChatError(0, (error as Error).name);
    }
    if (!response.ok) throw new ChatError(response.status, `OpenRouter respondió ${response.status}`);
    let data: Completion;
    try {
      data = (await response.json()) as Completion;
    } catch {
      throw new ChatError(502, 'respuesta de OpenRouter que no es JSON');
    }
    const content = data.choices?.[0]?.message?.content?.trim();
    // Vacía pasa cuando el proveedor corta la salida: cuenta como fallo de este modelo.
    if (!content) throw new ChatError(502, 'respuesta vacía');
    return content;
  };
}
