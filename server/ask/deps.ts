import { ServerConfig } from '../config';
import { Logger } from '../log';
import { RedisClient } from '../redis/redis';
import { ChatFn } from './chat';

/** Lo que necesita /api/ask. En producción lo arma api/ask.ts; en las pruebas, clientes falsos. */
export interface AskDeps {
  config: ServerConfig;
  redis: RedisClient | null;
  chat: ChatFn | null;
  now: () => Date;
  log: Logger;
}
