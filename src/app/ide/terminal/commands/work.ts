import { buildWorkspace } from '../../code-model/workspace';
import { Command } from '../command';
import { line, say, seg } from '../term-line';

export const workCommand: Command = {
  name: './work',
  run: (ctx) => {
    const { symbols } = buildWorkspace(ctx.content);
    const rows = ctx.content.work.cases.map((k) =>
      line(
        seg(k.symbol.padEnd(11), 'white', { goto: { file: symbols[k.symbol].file, line: symbols[k.symbol].line } }),
        seg(`  ${k.meta}`, 'dim'),
        seg(`  ${k.fact}`, 'red'),
      ),
    );
    return ctx.print([...rows, say(ctx.content.terminal.workTip, 'dim')], 60);
  },
};
