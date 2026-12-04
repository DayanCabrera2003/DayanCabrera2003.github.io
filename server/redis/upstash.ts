import { RedisConfig } from '../config';
import { RedisClient, RedisError } from './redis';

// Una consulta a Redis que tarda más que esto se da por caída: mejor "mantenimiento" que dejar
// al visitante esperando con la terminal ocupada.
const TIMEOUT_MS = 2500;

type Command = Array<string | number>;
type Reply = { result?: unknown; error?: string };

/**
 * Cliente de Upstash Redis por su API REST, con fetch y sin dependencias: son cinco comandos y
 * la API es un POST con el comando como arreglo JSON. Recibe la URL y el token; devuelve el
 * cliente. Cualquier fallo (red, tiempo, error de Redis) se convierte en RedisError.
 */
export function upstashRedis(config: RedisConfig, fetchFn: typeof fetch = fetch): RedisClient {
  async function post(path: string, body: Command | Command[]): Promise<unknown> {
    let response: Response;
    try {
      response = await fetchFn(`${config.url}${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new RedisError(`sin respuesta de Redis: ${(error as Error).name}`);
    }
    if (!response.ok) throw new RedisError(`Redis respondió ${response.status}`);
    return response.json();
  }

  /** Un comando suelto. Devuelve su resultado o lanza si Redis informó un error. */
  async function run(command: Command): Promise<unknown> {
    const reply = (await post('', command)) as Reply;
    if (reply.error) throw new RedisError(`error de Redis en ${command[0]}`);
    return reply.result;
  }

  return {
    async get(key) {
      const result = await run(['GET', key]);
      return result === null || result === undefined ? null : String(result);
    },
    async incr(key, ttlSeconds) {
      // INCR y EXPIRE en una sola transacción: si la función muere entre los dos, la clave no
      // queda sin expiración contando para siempre.
      const replies = (await post('/multi-exec', [
        ['INCR', key],
        ['EXPIRE', key, ttlSeconds],
      ])) as Reply[] | Reply;
      if (!Array.isArray(replies) || replies.some((r) => r.error)) throw new RedisError('error de Redis en INCR');
      return Number(replies[0].result);
    },
    async decr(key) {
      return Number(await run(['DECR', key]));
    },
    async setNx(key, value, ttlSeconds) {
      return (await run(['SET', key, value, 'NX', 'EX', ttlSeconds])) === 'OK';
    },
    async del(key) {
      await run(['DEL', key]);
    },
  };
}
