import { Command } from '../command';
import { line, say, seg } from '../term-line';

/** ./help necesita la tabla para listarla; la recibe al armarse en registry.ts. */
export function helpCommand(table: () => readonly Command[]): Command {
  return {
    name: './help',
    run: (ctx) => {
      const t = ctx.content.terminal;
      const rows = table()
        .filter((c) => !c.hidden)
        .map((c) => line(seg(`  ${c.name.padEnd(14)}`, 'white'), seg(t.descriptions[c.name] ?? '', 'dim')));
      return ctx.print([...rows, say(`  ${t.helpHidden}`, 'dim')], 30);
    },
  };
}
