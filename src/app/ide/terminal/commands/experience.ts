import { Command } from '../command';
import { line, say, seg } from '../term-line';

export const experienceCommand: Command = {
  name: './experience',
  run: (ctx) => {
    const { rows, languages } = ctx.content.experience;
    return ctx.print(
      [
        ...rows.map((r) => line(seg(r.period.padEnd(20), 'dim'), seg(r.place.padEnd(28), 'white'), seg(r.role))),
        say(languages, 'dim'),
      ],
      60,
    );
  },
};
