import { Command } from '../command';
import { line, seg } from '../term-line';

const STEPS = 20;

export const cvCommand: Command = {
  name: './cv',
  run: async (ctx) => {
    const t = ctx.content.terminal.cv;
    ctx.download(t.href);
    await ctx.print([line(seg(`${t.downloading} `, 'dim'))]);
    for (let i = 1; i <= STEPS; i++) {
      await ctx.wait(30);
      const bar = `[${'█'.repeat(i)}${'░'.repeat(STEPS - i)}] ${i * 5}%`;
      ctx.replaceLast(line(seg(`${t.downloading} `, 'dim'), seg(bar)));
    }
    await ctx.print([line(seg(t.done, 'ok'))]);
  },
};
