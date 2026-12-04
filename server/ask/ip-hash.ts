import { createHmac, randomBytes } from 'node:crypto';
import { RedisClient, RedisError } from '../redis/redis';
import { LIMITS } from './limits';

/**
 * Hash de la IP para los contadores: la IP en claro no se guarda ni se registra nunca.
 * Recibe Redis, el prefijo del entorno, el día y el grupo de la IP; devuelve 32 caracteres hex.
 *
 * La sal es aleatoria, distinta cada día y vive solo en Redis (se crea con SET NX la primera vez
 * que se necesita y expira con los contadores). No está en el código ni en una variable de
 * entorno: cuando expira ya no hay forma de recalcular a qué IP corresponde un hash, y los hashes
 * de días distintos no se pueden relacionar entre sí.
 */
export async function ipHash(redis: RedisClient, prefix: string, day: string, group: string): Promise<string> {
  const key = `${prefix}:ask:salt:${day}`;
  await redis.setNx(key, randomBytes(32).toString('hex'), LIMITS.dayKeySeconds);
  const salt = await redis.get(key);
  // Recién creada no puede faltar; si falta, Redis está en un estado raro y se falla cerrado.
  if (!salt) throw new RedisError('sal diaria ausente');
  return createHmac('sha256', salt).update(group).digest('hex').slice(0, 32);
}
