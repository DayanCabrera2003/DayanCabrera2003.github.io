import { shortPayload } from '../../../core/security/attack-patterns';
import { Command } from '../command';
import { askOutput, stage } from '../ask/ask-output';
import { say } from '../term-line';

/**
 * ./ask: pregunta sobre Dayan a la IA de /api/ask. Huginn redacta en el servidor y Muninn
 * verifica las citas antes de que la respuesta llegue aquí. Mientras espera, la terminal queda
 * ocupada y lo que se escriba entra en la cola, como con cualquier otro comando.
 */
export const askCommand: Command = {
  name: './ask',
  takesArgs: true,
  run: async (ctx, args) => {
    const t = ctx.content.terminal.ask;
    if (!args) return ctx.print([say(t.usage, 'dim')]);
    await ctx.print([stage(t.huginn, t.huginnHint, t.drafting)]);
    const result = await ctx.ask(args);
    await ctx.print(askOutput(result, ctx.content), 40);
    // El servidor (por patrón o por el propio modelo) vio una inyección: calavera, como en la terminal.
    if (result?.tipo === 'injection') await ctx.attack({ kind: 'injection', payload: shortPayload(args) });
  },
};
