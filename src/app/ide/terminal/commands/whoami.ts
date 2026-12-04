import { Command } from '../command';
import { say } from '../term-line';

export const whoamiCommand: Command = {
  name: './whoami',
  run: async (ctx) => {
    const t = ctx.content.terminal;
    await ctx.print([say(t.whoami.loading, 'dim')], 300);
    await ctx.print([{ kind: 'whoami', rows: t.whoami.rows }]);
    await ctx.print([say(`// ${ctx.content.ide.motto.latin}.`, 'dim')], 200);
  },
};
