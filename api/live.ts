import { readConfig } from '../server/config';
import { lastPush } from '../server/live/github';
import { handleLive } from '../server/live/handle-live';
import { consoleLog } from '../server/log';

// Punto de entrada de la función /api/live. Solo arma las dependencias reales; la lógica y sus
// pruebas están en server/, fuera de api/, porque Vercel convierte en función cada archivo de
// api/ y recomienda dejar ahí solo los puntos de entrada.
const config = readConfig();

export default {
  fetch: (request: Request) => handleLive(request, { lastPush: () => lastPush(config.githubToken), log: consoleLog }),
};
