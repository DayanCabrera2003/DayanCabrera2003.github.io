import { Command } from '../command';
import { say } from '../term-line';

export const manCorvoCommand: Command = {
  name: 'man corvo',
  hidden: true,
  shiny: 'man-corvo',
  run: (ctx) => ctx.print(ctx.content.terminal.man.map((l) => say(l, /^[A-Z]/.test(l) ? 'white' : 'plain')), 25),
};
