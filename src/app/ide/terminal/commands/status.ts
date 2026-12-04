import { AskStatus } from '../../../core/ask/ask-contract';
import { SiteContent } from '../../../core/content/content.types';
import { Command } from '../command';
import { Seg, fill, line, seg } from '../term-line';

/** Texto del estado de ./ask: disponibles hoy, cerrado, mantenimiento o sin datos. */
function askState(status: AskStatus | null, s: SiteContent['terminal']['status']): Seg {
  if (!status) return seg(s.askUnknown, 'dim');
  if (status.estado === 'mantenimiento') return seg(s.askMaintenance, 'red');
  if (status.estado === 'cerrado') return seg(fill(s.askClosed, { total: status.tope }), 'red');
  return seg(fill(s.askOpen, { left: Math.max(0, status.tope - status.usadas), total: status.tope }));
}

export const statusCommand: Command = {
  name: './status',
  run: async (ctx) => {
    const s = ctx.content.terminal.status;
    const ask = await ctx.askStatus();
    return ctx.print([
      line(seg(s.dayan.padEnd(10), 'dim'), seg(ctx.asleep() ? s.asleep : s.online, 'red'), seg(` · Asunción ${ctx.liveTime().slice(0, 5)}`)),
      line(seg(s.ask.padEnd(10), 'dim'), askState(ask, s)),
      line(seg(s.site.padEnd(10), 'dim'), seg(s.siteValue)),
    ]);
  },
};
