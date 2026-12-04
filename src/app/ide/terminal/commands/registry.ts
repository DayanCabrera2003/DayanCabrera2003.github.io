import { Command } from '../command';
import { askCommand } from './ask';
import { clearCommand } from './clear';
import { contactCommand } from './contact';
import { cvCommand } from './cv';
import { experienceCommand } from './experience';
import { forgetCommand } from './forget';
import { gitLogCommand } from './git-log';
import { helpCommand } from './help';
import { lsLaCommand } from './ls-la';
import { manCorvoCommand } from './man-corvo';
import { lsNestCommand } from './nest';
import { privacyCommand } from './privacy';
import { rmRfCommand } from './rm-rf';
import {
  chmodCommand,
  curlCommand,
  forkBombCommand,
  nmapCommand,
  passwdCommand,
  sshCommand,
  sudoSuCommand,
} from './simple-hidden';
import { statusCommand } from './status';
import { sudoHireCommand } from './sudo-hire';
import { whoamiCommand } from './whoami';
import { workCommand } from './work';

/**
 * Tabla cerrada de comandos. El orden de los públicos es el de ./help y el autocompletado.
 * Agregar un comando es agregar su archivo y una línea aquí; nada más puede ejecutarse.
 */
export const COMMANDS: readonly Command[] = [
  whoamiCommand,
  askCommand,
  workCommand,
  experienceCommand,
  contactCommand,
  cvCommand,
  statusCommand,
  privacyCommand,
  forgetCommand,
  helpCommand(() => COMMANDS),
  clearCommand,
  gitLogCommand,
  sudoHireCommand,
  rmRfCommand,
  passwdCommand,
  lsLaCommand,
  sshCommand,
  nmapCommand,
  curlCommand,
  forkBombCommand,
  sudoSuCommand,
  chmodCommand,
  manCorvoCommand,
  lsNestCommand,
];

/** Ids de todos los objetos brillantes que se pueden encontrar. */
export const SHINIES: readonly string[] = COMMANDS.flatMap((c) => (c.shiny ? [c.shiny] : []));
