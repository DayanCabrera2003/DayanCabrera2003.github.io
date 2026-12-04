import { Command } from '../command';
import { say } from '../term-line';

export const privacyCommand: Command = {
  name: './privacy',
  run: (ctx) => ctx.print(ctx.content.terminal.privacy.map((p, i) => say(p, i === 0 ? 'white' : 'plain')), 40),
};
