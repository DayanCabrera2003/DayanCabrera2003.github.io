import { handleAsk } from '../server/ask/handle-ask';
import { openRouterChat } from '../server/ask/openrouter';
import { vercelBotCheck } from '../server/ask/vercel-bot-check';
import { readConfig } from '../server/config';
import { consoleLog } from '../server/log';
import { upstashRedis } from '../server/redis/upstash';

// Punto de entrada de la función /api/ask. Arma los clientes reales una vez por instancia (con
// Fluid compute una instancia atiende varias peticiones) y delega todo en server/ask. Sin clave
// o sin Redis, los clientes quedan en null y la función responde "mantenimiento": así se
// comporta en Preview, que no tiene la clave de OpenRouter.
const config = readConfig();
const deps = {
  config,
  redis: config.redis ? upstashRedis(config.redis) : null,
  chat: config.openRouterKey ? openRouterChat(config.openRouterKey) : null,
  isBot: config.botId ? vercelBotCheck : null,
  now: () => new Date(),
  log: consoleLog,
};

export default {
  fetch: (request: Request) => handleAsk(request, deps),
};
