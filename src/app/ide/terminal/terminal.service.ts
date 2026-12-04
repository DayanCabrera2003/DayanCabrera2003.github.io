import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nService } from '../../core/i18n/i18n.service';
import { detectAttack } from '../../core/security/attack-patterns';
import { FileId } from '../code-model/tokens';
import { EditorStateService } from '../editor/editor-state.service';
import { EffectsService } from '../effects/effects.service';
import { LiveValuesService } from '../live/live-values.service';
import { AskClientService } from './ask/ask-client.service';
import { CommandContext } from './command';
import { COMMANDS, SHINIES } from './commands/registry';
import { CrowMemoryService } from './crow-memory.service';
import { NestService } from './nest.service';
import { findCommand, normalize } from './parser';
import { Seg, TermLine, TermLineInput, fill, line, say, seg } from './term-line';
import { TerminalActionsService } from './terminal-actions.service';

// Líneas que se conservan: la salida no crece sin límite si alguien deja la pestaña abierta.
const MAX_LINES = 300;
// Comandos que esperan turno mientras otro corre; lo que pase de aquí se descarta.
const MAX_QUEUED = 10;
// Después de cuántos comandos el cuervo pregunta si puede recordar al visitante.
const ASK_AFTER = 3;
const FILE_IDS: FileId[] = ['dayan.ts', 'work.ts', 'experience.ts', 'principles.md', 'contact.json'];
// Solo estas respuestas cuentan como consentimiento o rechazo; cualquier otra cosa se trata como comando.
const CONSENT_ANSWER = /^(s|si|sí|y|yes|n|no)$/i;
const CONSENT_YES = /^(s|si|sí|y|yes)$/i;

/**
 * Estado y ejecución de la terminal: líneas, historial, arranque y el contexto que reciben los
 * comandos. Es un servicio raíz para que la salida sobreviva al cambio de idioma.
 */
@Injectable({ providedIn: 'root' })
export class TerminalService {
  private readonly i18n = inject(I18nService);
  private readonly editor = inject(EditorStateService);
  private readonly live = inject(LiveValuesService);
  private readonly nest = inject(NestService);
  private readonly crow = inject(CrowMemoryService);
  private readonly actions = inject(TerminalActionsService);
  private readonly askClient = inject(AskClientService);
  private readonly effects = inject(EffectsService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly lines = signal<TermLine[]>([]);
  /** Mientras es true hay un comando en curso; lo que se envíe entonces espera en la cola. */
  readonly busy = signal(false);
  /** Sin pausas entre líneas: con movimiento reducido y en las pruebas. */
  instant = !this.browser || matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Entradas ya normalizadas que esperan a que termine el comando en curso.
  private queue: string[] = [];
  private history: string[] = [];
  private cursor = 0;
  private commandsRun = 0;
  private awaitingConsent = false;
  private booted = false;
  // Contador de identidad de líneas; no se reinicia con clear para que un id nunca se repita.
  private nextId = 0;

  constructor() {
    // Con consentimiento, la memoria del cuervo sigue el último archivo abierto.
    effect(() => this.crow.track(this.editor.active()));
  }

  /** Líneas de arranque, la bienvenida del cuervo si recuerda al visitante, y la invitación. */
  async boot(): Promise<void> {
    if (this.booted) return;
    this.booted = true;
    this.busy.set(true);
    try {
      const t = this.i18n.content().terminal;
      await this.print(t.boot.map((b, i) => (i === 0 ? say(b, 'dim') : line(seg('[ ok ]', 'ok'), seg(b.slice(6), 'dim')))), 260);
      const previous = this.crow.previous;
      if (previous) {
        const date = new Intl.DateTimeFormat(this.i18n.lang(), { day: 'numeric', month: 'short' }).format(new Date(previous.lastVisit));
        await this.print([say(fill(t.crow.welcomeBack, { date, file: previous.lastFile }), 'dim')]);
        if (previous.attempts > 0) await this.print([say(fill(t.crow.attempts, { n: previous.attempts }), 'red')]);
      }
      await this.print([say(t.invite, 'white'), say(`// ${this.i18n.content().ide.motto.latin}.`, 'dim')], 200);
    } finally {
      this.busy.set(false);
    }
    // Lo que se escribió durante el arranque espera a que termine para ejecutarse.
    await this.drain();
  }

  /**
   * Ejecuta lo escrito. Todo lo que escribe el visitante se trata como texto, nunca como código.
   * Si hay un comando en curso la entrada se encola (hasta MAX_QUEUED) y se ejecuta en orden al
   * terminar: así nada se pierde en silencio y las salidas no se entrelazan.
   */
  async submit(raw: string): Promise<void> {
    const input = normalize(raw);
    if (this.busy()) {
      if (input && this.queue.length < MAX_QUEUED) this.queue.push(input);
      return;
    }
    await this.execute(input);
    await this.drain();
  }

  /** Vacía la cola en orden. Cada comando imprime su prompt al empezar, no al encolarse. */
  private async drain(): Promise<void> {
    while (!this.busy() && this.queue.length) await this.execute(this.queue.shift() as string);
  }

  private async execute(input: string): Promise<void> {
    this.push([{ kind: 'prompt', input }]);
    if (!input) return;
    this.history.push(input);
    this.cursor = this.history.length;
    const t = this.i18n.content().terminal;

    this.busy.set(true);
    try {
      if (this.awaitingConsent) {
        this.awaitingConsent = false;
        if (CONSENT_ANSWER.test(input)) {
          const yes = CONSENT_YES.test(input);
          if (yes) this.crow.accept(this.editor.active());
          await this.print([say(yes ? t.crow.accepted : t.crow.declined, yes ? 'ok' : 'dim')]);
          return;
        }
        // No es una respuesta: no se guarda nada y la entrada sigue su camino como comando.
      }

      // Antes que la tabla de comandos: un payload nunca se ejecuta ni se manda a /api/ask. La
      // calavera es solo un efecto; un falso positivo cuesta reescribir la línea, nada más.
      const attack = detectAttack(input);
      const match = attack ? null : findCommand(input, COMMANDS);
      if (attack) {
        await this.effects.attack(attack);
        const a = this.i18n.content().attack;
        await this.print([say(fill(a.after, { kind: a.names[attack.kind] }), 'red')]);
      } else if (!match) {
        await this.print([line(seg(`${t.notFound} `, 'red'), seg(input), seg(` ${t.tryHelp}`, 'dim'))]);
      } else {
        if (match.command.shiny) this.nest.collect(match.command.shiny);
        await match.command.run(this.context(), match.args);
      }

      this.commandsRun++;
      if (this.commandsRun >= ASK_AFTER && this.crow.shouldAsk()) {
        this.crow.markAsked();
        this.awaitingConsent = true;
        await this.print([say(t.crow.question, 'white')]);
      }
    } finally {
      this.busy.set(false);
    }
  }

  /**
   * Imprime un aviso que no responde a ningún comando (por ejemplo, al pulsar F12). Va directo a
   * la salida aunque haya un comando en curso: es una línea suelta y no espera turno.
   */
  notice(lines: TermLineInput[]): void {
    this.push(lines);
  }

  /** Clic en un segmento con destino en el editor. */
  follow(s: Seg): void {
    if (s.goto) this.editor.goTo(s.goto.file, s.goto.line);
  }

  historyBack(): string {
    if (this.cursor > 0) this.cursor--;
    return this.history[this.cursor] ?? '';
  }

  historyForward(): string {
    if (this.cursor < this.history.length) this.cursor++;
    return this.history[this.cursor] ?? '';
  }

  private context(): CommandContext {
    // Id de la última línea que imprimió este comando. replaceLast la busca por id y no por
    // posición: si llega un aviso suelto en medio de una barra de progreso, la barra no lo pisa.
    let lastOwn: number | null = null;
    return {
      content: this.i18n.content(),
      lang: this.i18n.lang(),
      print: async (lines, delayMs) => {
        await this.print(lines, delayMs, (id) => (lastOwn = id));
      },
      replaceLast: (l) => {
        const next = this.withId(l);
        const previous = lastOwn;
        lastOwn = next.id;
        this.lines.update((all) => {
          const at = previous === null ? -1 : all.findIndex((x) => x.id === previous);
          // Si la línea ya salió del búfer, se agrega: reemplazar la última sería pisar otra.
          return at === -1 ? [...all, next].slice(-MAX_LINES) : all.map((x, i) => (i === at ? next : x));
        });
      },
      wait: (ms) => this.wait(ms),
      clear: () => this.lines.set([]),
      goTo: (file, l) => this.editor.goTo(file, l),
      download: (href) => this.actions.download(href),
      openMail: (email, subject) => this.actions.openMail(email, subject),
      wipeEditor: () => this.wipeEditor(),
      forget: () => {
        this.nest.clear();
        this.crow.forget();
      },
      nest: () => ({ found: this.nest.found(), total: SHINIES.length }),
      liveTime: () => this.live.time(),
      asleep: () => this.live.asleep(),
      fileIds: () => FILE_IDS,
      ask: (question) => this.askClient.ask({ pregunta: question, idioma: this.i18n.lang() }),
      askStatus: () => this.askClient.status(),
      attack: (hit) => this.effects.attack(hit),
    };
  }

  private async print(lines: TermLineInput[], delayMs = 0, onPrinted?: (id: number) => void): Promise<void> {
    for (const l of lines) {
      const [printed] = this.push([l]);
      onPrinted?.(printed.id);
      if (delayMs) await this.wait(delayMs);
    }
  }

  /** Agrega líneas a la salida y devuelve las que quedaron con su id. */
  private push(lines: TermLineInput[]): TermLine[] {
    const added = lines.map((l) => this.withId(l));
    this.lines.update((all) => [...all, ...added].slice(-MAX_LINES));
    return added;
  }

  private withId(l: TermLineInput): TermLine {
    return { ...l, id: this.nextId++ };
  }

  private wait(ms: number): Promise<void> {
    return this.instant ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async wipeEditor(): Promise<void> {
    this.editor.wiping.set(true);
    await this.wait(1800);
    this.editor.wiping.set(false);
  }
}
