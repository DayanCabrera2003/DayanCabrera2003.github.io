import { TerminalText } from '../../../core/content/content.types';
import { Command } from '../command';
import { say } from '../term-line';

type HiddenKey = keyof TerminalText['hidden'];

/** Comando escondido que solo imprime un texto fijo del contenido. */
function fixed(name: string, shiny: string, key: HiddenKey, extra: Partial<Command> = {}): Command {
  return {
    name,
    hidden: true,
    shiny,
    ...extra,
    run: (ctx) => {
      const value = ctx.content.terminal.hidden[key];
      const lines = Array.isArray(value) ? value : [value];
      return ctx.print(lines.map((l) => say(l, 'plain')), 60);
    },
  };
}

export const passwdCommand = fixed('cat /etc/passwd', 'etc-passwd', 'passwd');
export const sshCommand = fixed('ssh', 'ssh', 'ssh', { takesArgs: true });
export const nmapCommand = fixed('nmap', 'nmap', 'nmap', { takesArgs: true });
export const curlCommand = fixed('curl', 'curl', 'curl', { takesArgs: true });
export const forkBombCommand = fixed(':(){ :|:& };:', 'fork-bomb', 'forkBomb', { aliases: [':(){:|:&};:'] });
export const sudoSuCommand = fixed('sudo su', 'sudo-su', 'sudoSu', { aliases: ['sudo -i', 'su'] });
export const chmodCommand = fixed('chmod 777', 'chmod-777', 'chmod', { takesArgs: true, aliases: ['chmod -R 777'] });
