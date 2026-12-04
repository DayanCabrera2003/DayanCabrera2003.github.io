import { Command } from '../command';
import { say } from '../term-line';

/** Hasta que exista la función del servidor, ./ask solo explica que llega pronto. */
export const askCommand: Command = {
  name: './ask',
  takesArgs: true,
  run: (ctx, args) => {
    const t = ctx.content.terminal.ask;
    return ctx.print([say(args ? t.soon : t.usage, 'dim')]);
  },
};
