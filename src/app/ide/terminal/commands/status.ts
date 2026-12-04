import { Command } from '../command';
import { line, seg } from '../term-line';

export const statusCommand: Command = {
  name: './status',
  run: (ctx) => {
    const s = ctx.content.terminal.status;
    return ctx.print([
      line(seg(s.dayan.padEnd(10), 'dim'), seg(ctx.asleep() ? s.asleep : s.online, 'red'), seg(` · Asunción ${ctx.liveTime().slice(0, 5)}`)),
      line(seg(s.ask.padEnd(10), 'dim'), seg(s.askSoon)),
      line(seg(s.site.padEnd(10), 'dim'), seg(s.siteValue)),
    ]);
  },
};
