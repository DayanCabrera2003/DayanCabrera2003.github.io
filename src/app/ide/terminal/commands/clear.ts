import { Command } from '../command';

export const clearCommand: Command = { name: 'clear', run: (ctx) => ctx.clear() };
