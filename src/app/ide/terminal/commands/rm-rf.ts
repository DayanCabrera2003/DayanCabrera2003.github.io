import { Command } from '../command';
import { say } from '../term-line';

export const rmRfCommand: Command = {
  name: 'rm -rf /',
  aliases: ['sudo rm -rf /', 'rm -rf /*', 'sudo rm -rf /*'],
  hidden: true,
  shiny: 'rm-rf',
  run: async (ctx) => {
    const t = ctx.content.terminal.hidden;
    await ctx.print(ctx.fileIds().map((f) => say(`${t.rmRf} ${f}`, 'dim')), 80);
    await ctx.wipeEditor();
    await ctx.print([say(t.rmRfEnd, 'ok')]);
  },
};
