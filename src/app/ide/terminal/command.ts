import { AskResponse, AskStatus } from '../../core/ask/ask-contract';
import { Lang, SiteContent } from '../../core/content/content.types';
import { AttackHit } from '../../core/security/attack-patterns';
import { FileId } from '../code-model/tokens';
import { TermLineInput } from './term-line';

/**
 * Lo único que un comando puede hacer. Los comandos no tocan el DOM ni los servicios
 * directamente: así la tabla de comandos es fácil de revisar y de probar.
 */
export interface CommandContext {
  readonly content: SiteContent;
  readonly lang: Lang;
  /** Imprime líneas; con delayMs, una a una con esa pausa (sin pausa si hay movimiento reducido). */
  print(lines: TermLineInput[], delayMs?: number): Promise<void>;
  /** Reemplaza la última línea impresa (barras de progreso). */
  replaceLast(line: TermLineInput): void;
  wait(ms: number): Promise<void>;
  clear(): void;
  goTo(file: FileId, line: number): void;
  download(href: string): void;
  openMail(email: string, subject: string): void;
  wipeEditor(): Promise<void>;
  forget(): void;
  nest(): { found: string[]; total: number };
  liveTime(): string;
  asleep(): boolean;
  fileIds(): FileId[];
  /** Pregunta a /api/ask en el idioma de la página. null si no hubo conexión. */
  ask(question: string): Promise<AskResponse | null>;
  /** Estado de ./ask para ./status. null si no hubo conexión. */
  askStatus(): Promise<AskStatus | null>;
  /** Muestra la calavera; termina cuando ya está en pantalla. */
  attack(hit: AttackHit): Promise<void>;
}

export interface Command {
  /** Lo que se escribe, puede tener espacios ('git log'). */
  name: string;
  aliases?: string[];
  /** Acepta texto después del nombre, separado por un espacio (./ask <pregunta>). */
  takesArgs?: boolean;
  /** No aparece en ./help ni en el autocompletado. */
  hidden?: boolean;
  /** Objeto brillante que deja en ~/.nest la primera vez. Solo los escondidos tienen uno. */
  shiny?: string;
  run(ctx: CommandContext, args: string): void | Promise<void>;
}
