import { Command } from '../command';
import { say } from '../term-line';

export const lsLaCommand: Command = {
  name: 'ls -la',
  aliases: ['ls -al', 'ls -a'],
  hidden: true,
  shiny: 'ls-la',
  run: (ctx) =>
    ctx.print(
      [
        'drwxr-xr-x  dayan  .',
        'drwx------  dayan  .nest',
        ...ctx.fileIds().map((f) => `-rw-r--r--  dayan  ${f}`),
      ].map((l) => say(l)),
      40,
    ),
};
