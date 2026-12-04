import { Command } from '../command';
import { line, seg } from '../term-line';

export const contactCommand: Command = {
  name: './contact',
  run: (ctx) => {
    const { email, links, location } = ctx.content.contact;
    return ctx.print(
      [
        line(seg('email'.padEnd(22), 'dim'), seg(email, 'white', { href: `mailto:${email}` })),
        ...links.map((l) => line(seg(l.label.padEnd(22), 'dim'), seg(l.href.replace(/^https:\/\//, ''), 'plain', { href: l.href }))),
        line(seg(location, 'dim')),
      ],
      50,
    );
  },
};
