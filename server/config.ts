/**
 * Configuración de las funciones de /api. Es el único archivo del servidor que lee variables de
 * entorno: el resto recibe la configuración ya armada, y así las pruebas pasan la suya sin tocar
 * process.env. Ningún valor de aquí se envía al navegador.
 */

/** Cadena de modelos por defecto, en orden. Se puede reemplazar con ASK_MODELS sin desplegar código. */
export const DEFAULT_MODELS: readonly string[] = [
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'openrouter/free',
];

export interface RedisConfig {
  url: string;
  token: string;
}

export interface ServerConfig {
  /** Interruptor de ./ask. Cambiarlo en Vercel exige volver a desplegar; ver también la clave off en Redis. */
  askEnabled: boolean;
  openRouterKey: string | null;
  models: string[];
  redis: RedisConfig | null;
  /**
   * Prefijo de las claves de Redis. La misma base sirve a Production y a Preview, así que cada
   * entorno lleva sus propios contadores: probar en una vista previa no gasta la cuota real.
   */
  keyPrefix: string;
  githubToken: string | null;
  /** Verificación anti-bots de /api/ask (BotID). Apagarla es la salida de emergencia si falla. */
  botId: boolean;
}

type Env = Record<string, string | undefined>;

/** Texto no vacío o null: una variable definida pero vacía cuenta como ausente. */
function present(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/**
 * Arma la configuración a partir de las variables de entorno. Recibe el entorno (por defecto el
 * del proceso); devuelve la configuración. No lanza: si falta algo, la función responde
 * "mantenimiento" en vez de caerse.
 */
export function readConfig(env: Env = process.env): ServerConfig {
  const url = present(env['KV_REST_API_URL']);
  const token = present(env['KV_REST_API_TOKEN']);
  const models = (present(env['ASK_MODELS']) ?? '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  return {
    // Apagado solo con "false" explícito: una variable ausente no apaga el servicio.
    askEnabled: present(env['ASK_ENABLED'])?.toLowerCase() !== 'false',
    openRouterKey: present(env['OPENROUTER_API_KEY']),
    models: models.length ? models : [...DEFAULT_MODELS],
    redis: url && token ? { url, token } : null,
    keyPrefix: present(env['VERCEL_ENV']) ?? 'development',
    githubToken: present(env['GITHUB_TOKEN']),
    // Igual que ASK_ENABLED: solo "false" explícito la apaga.
    botId: present(env['ASK_BOTID'])?.toLowerCase() !== 'false',
  };
}
