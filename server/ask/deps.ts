import { ServerConfig } from '../config';
import { Logger } from '../log';
import { RedisClient } from '../redis/redis';
import { BotCheck } from './bot-check';
import { ChatFn } from './chat';

/** Lo que necesita /api/ask. En producción lo arma api/ask.ts; en las pruebas, clientes falsos. */
export interface AskDeps {
  config: ServerConfig;
  redis: RedisClient | null;
  chat: ChatFn | null;
  /** Verificación anti-bots. null si está apagada (ASK_BOTID=false) o en las pruebas que no la usan. */
  isBot: BotCheck | null;
  now: () => Date;
  log: Logger;
}
