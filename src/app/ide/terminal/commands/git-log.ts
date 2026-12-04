import { Command } from '../command';
import { line, seg } from '../term-line';

/** Hash corto y estable a partir de un texto (FNV-1a), solo para que parezca un commit. */
export function shortHash(text: string): string {
  let h = 0x811c9dc5;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0').slice(0, 7);
}

export const gitLogCommand: Command = {
  name: 'git log',
  hidden: true,
  shiny: 'git-log',
  run: (ctx) =>
    ctx.print(
      ctx.content.experience.rows.map((r, i) =>
        line(
          seg('* ', 'red'),
          seg(shortHash(r.place + r.period), 'white'),
          seg(i === 0 ? ' (HEAD -> main)' : '', 'red'),
          seg(` ${r.period} `),
          seg(r.place, 'dim'),
          seg(`  ${r.role}`),
        ),
      ),
      90,
    ),
};
