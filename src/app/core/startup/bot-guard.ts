import { initBotId } from 'botid/client/core';

/**
 * Protección anti-bots de /api/ask con Vercel BotID, en su nivel básico (gratuito en todos los
 * planes). initBotId envuelve fetch: solo cuando la página hace POST a /api/ask carga el desafío
 * desde el propio dominio y agrega su resultado en una cabecera; el resto de las peticiones no
 * cambia y una página que nadie usa para preguntar no carga nada.
 *
 * El nivel tiene que ser el mismo que pide el servidor (server/ask/vercel-bot-check.ts).
 */
export function startBotGuard(): void {
  initBotId({ protect: [{ path: '/api/ask', method: 'POST', advancedOptions: { checkLevel: 'basic' } }] });
}
