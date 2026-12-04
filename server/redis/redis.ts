/**
 * Las pocas operaciones de Redis que usan los límites de ./ask. Es una interfaz para que las
 * pruebas usen una versión en memoria y nunca la base real.
 */
export interface RedisClient {
  get(key: string): Promise<string | null>;
  /** Incrementa y deja la clave con expiración; devuelve el valor nuevo. */
  incr(key: string, ttlSeconds: number): Promise<number>;
  decr(key: string): Promise<number>;
  /** SET NX EX: devuelve true si la clave no existía y quedó creada. */
  setNx(key: string, value: string, ttlSeconds: number): Promise<boolean>;
  del(key: string): Promise<void>;
}

/** Redis no respondió o respondió con error. ./ask falla cerrado: responde "mantenimiento". */
export class RedisError extends Error {
  override readonly name = 'RedisError';
}
