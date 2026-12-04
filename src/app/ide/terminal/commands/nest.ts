import { Command } from '../command';
import { fill, say } from '../term-line';

export const lsNestCommand: Command = {
  name: 'ls -a ~/.nest',
  aliases: ['ls ~/.nest', 'ls -la ~/.nest'],
  hidden: true,
  run: (ctx) => {
    const t = ctx.content.terminal.hidden;
    const { found, total } = ctx.nest();
    if (!found.length) return ctx.print([say(t.nestEmpty, 'dim')]);
    return ctx.print([
      ...found.map((id) => say(`${id}.shiny`, 'white')),
      say(fill(t.nestProgress, { found: found.length, total }), 'red'),
    ]);
  },
};
