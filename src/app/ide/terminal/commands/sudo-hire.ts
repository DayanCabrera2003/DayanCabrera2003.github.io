import { Command } from '../command';
import { say } from '../term-line';

export const sudoHireCommand: Command = {
  name: 'sudo hire-dayan',
  hidden: true,
  shiny: 'sudo-hire-dayan',
  run: async (ctx) => {
    const t = ctx.content.terminal.hidden;
    await ctx.print([say(t.sudoPassword, 'dim')]);
    await ctx.wait(700);
    await ctx.print([say('****', 'dim')]);
    await ctx.wait(500);
    await ctx.print([say(t.sudoGranted, 'ok')]);
    ctx.openMail(ctx.content.contact.email, t.mailSubject);
  },
};
