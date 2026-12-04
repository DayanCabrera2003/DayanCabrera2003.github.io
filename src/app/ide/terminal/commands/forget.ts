import { Command } from '../command';
import { say } from '../term-line';

export const forgetCommand: Command = {
  name: './forget',
  run: (ctx) => {
    ctx.forget();
    return ctx.print([say(ctx.content.terminal.forget, 'ok')]);
  },
};
