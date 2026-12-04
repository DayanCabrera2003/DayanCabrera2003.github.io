import { Command } from './command';

/**
 * Sugerencias para lo que se está escribiendo. Recibe la entrada y la tabla; devuelve los
 * nombres de comandos públicos que empiezan igual. Una barra sola cuenta como ./, que es lo que
 * la gente escribe cuando no recuerda el punto.
 */
export function suggest(input: string, commands: readonly Command[]): string[] {
  const text = input.trimStart() === '/' ? './' : input.trimStart();
  if (!text) return [];
  return commands
    .filter((c) => !c.hidden && c.name.startsWith(text) && c.name !== text)
    .map((c) => c.name);
}
