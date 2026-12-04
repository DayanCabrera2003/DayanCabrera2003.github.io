import { checkBotId } from 'botid/server';
import { BotCheck } from './bot-check';

/**
 * BotID de Vercel en su nivel básico, el gratuito en todos los planes. El nivel se fija aquí y en
 * el navegador (src/app/core/startup/bot-guard.ts): si no coinciden, BotID rechaza a todos.
 *
 * checkBotId lee las cabeceras de la petición del contexto que Vercel da a cada función, así que
 * no recibe la petición. Solo se usa desde api/ask.ts: fuera de Vercel no hay ese contexto.
 */
export const vercelBotCheck: BotCheck = async () => {
  const verdict = await checkBotId({ advancedOptions: { checkLevel: 'basic' } });
  return verdict.isBot;
};
