import { Command } from './command';

/** Largo máximo de la entrada. Se corta antes de comparar nada, como pide el diseño de seguridad. */
export const MAX_INPUT = 300;

/** Limpia lo escrito: corta al máximo, recorta y colapsa espacios. Recibe el texto; devuelve el normalizado. */
export function normalize(raw: string): string {
  return raw.slice(0, MAX_INPUT).trim().replace(/\s+/g, ' ');
}

/**
 * Busca lo escrito en la tabla cerrada de comandos. Recibe la entrada normalizada y la tabla;
 * devuelve el comando y sus argumentos, o null. Nada de lo escrito se interpreta ni se evalúa:
 * solo se compara con nombres fijos.
 */
export function findCommand(input: string, commands: readonly Command[]): { command: Command; args: string } | null {
  for (const command of commands) {
    for (const name of [command.name, ...(command.aliases ?? [])]) {
      if (input === name) return { command, args: '' };
      if (command.takesArgs && input.startsWith(`${name} `)) return { command, args: input.slice(name.length + 1) };
    }
  }
  return null;
}
