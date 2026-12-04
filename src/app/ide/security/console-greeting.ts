import { skullText } from '../../core/security/skull-art';

/** Lo que se escribe en la consola: formato con %c y el estilo de cada parte. */
export type ConsoleArgs = [string, ...string[]];

/**
 * Mensaje para quien abre la consola: la calavera en rojo y unas líneas con una pista hacia un
 * comando escondido. Recibe las líneas del idioma; devuelve los argumentos de console.log. El
 * estilo con %c no es HTML ni código: la consola solo lo usa para pintar.
 */
export function consoleGreeting(lines: readonly string[]): ConsoleArgs {
  return [
    `%c${skullText()}\n%c\n${lines.join('\n')}`,
    'color:#ff2a4d;font-family:monospace;line-height:1.1',
    'color:#b5b5b5;font-family:monospace;font-size:12px',
  ];
}
