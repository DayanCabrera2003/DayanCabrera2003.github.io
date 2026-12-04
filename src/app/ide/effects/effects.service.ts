import { DOCUMENT, DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { AttackHit } from '../../core/security/attack-patterns';
import { FileId } from '../code-model/tokens';
import { buildWorkspace } from '../code-model/workspace';
import { EditorStateService } from '../editor/editor-state.service';
import { AttackService } from './attack/attack.service';
import { Reveal, lineLengths } from './autotype/typing';
import { AutotypeService } from './autotype/autotype.service';
import { CrowService } from './crow/crow.service';
import { GhostCursorService } from './ghost/ghost-cursor.service';
import { GlitchService } from './glitch/glitch.service';
import { IdleService } from './idle/idle.service';
import { MotionService } from './motion.service';
import { SoundService } from './sound/sound.service';

// Tecleo largo al entrar por primera vez en la sesión; rápido al cambiar de archivo o de idioma.
export const FIRST_TYPE_MS = 2400;
export const SWITCH_TYPE_MS = 450;

/**
 * Punto único de los efectos del IDE. Los componentes piden y leen efectos aquí y no conocen
 * cómo están hechos: así se pueden cambiar o apagar sin tocar el editor ni la terminal. También
 * decide cuándo corre cada uno (transiciones, inactividad, visitas del cursor fantasma).
 *
 * Nada arranca hasta start(), que se llama después de hidratar: el prerender no ejecuta efectos.
 */
@Injectable({ providedIn: 'root' })
export class EffectsService {
  private readonly doc = inject(DOCUMENT);
  private readonly i18n = inject(I18nService);
  private readonly editor = inject(EditorStateService);
  private readonly motion = inject(MotionService);
  private readonly typing = inject(AutotypeService);
  private readonly glitch = inject(GlitchService);
  private readonly sound = inject(SoundService);
  private readonly ghost = inject(GhostCursorService);
  private readonly idle = inject(IdleService);
  private readonly crow = inject(CrowService);
  private readonly attacks = inject(AttackService);

  private readonly running = signal(false);
  // Último idioma y archivo vistos: la primera vez es la entrada, las siguientes son transiciones.
  private last: string | null = null;

  readonly soundOn = this.sound.enabled.asReadonly();
  readonly sleeping = this.idle.idle.asReadonly();
  readonly typingActive = this.typing.active;
  readonly coffee = this.ghost.coffee.asReadonly();
  readonly ghostPresent = this.ghost.present.asReadonly();
  readonly ghostErased = this.ghost.erased.asReadonly();
  /** La calavera en pantalla, o null. */
  readonly attackShow = this.attacks.show.asReadonly();
  readonly shaking = this.attacks.shaking.asReadonly();
  private readonly workspace = computed(() => buildWorkspace(this.i18n.content()));

  constructor() {
    // Si el inyector raíz se destruye (en las pruebas, entre una y otra) no quedan temporizadores vivos.
    inject(DestroyRef).onDestroy(() => this.stop());
    effect(() => {
      const key = `${this.i18n.lang()}|${this.editor.active()}`;
      if (!this.running() || key === this.last) return;
      const first = this.last === null;
      this.last = key;
      const file = this.editor.active();
      untracked(() => (first ? this.enter(file) : this.transition(file)));
    });
  }

  start(): void {
    if (this.running()) return;
    this.sound.restore();
    this.running.set(true);
    const visible = () => this.doc.visibilityState === 'visible';
    this.ghost.start(
      () => !this.motion.reduced() && visible() && this.editor.active() === 'dayan.ts' && !this.typing.active(),
    );
    this.idle.start(() => !this.motion.reduced() && visible());
    this.crow.start();
  }

  /** Apaga todo lo que start() encendió. Lo usan las pruebas; el sitio no lo necesita. */
  stop(): void {
    this.running.set(false);
    this.last = null;
    this.typing.finish();
    this.ghost.stop();
    this.idle.stop();
    this.crow.stop();
  }

  /** Lo visible de un archivo mientras se teclea, o null si se ve entero. */
  revealFor(file: FileId): Reveal | null {
    return this.typing.revealFor(file);
  }

  /** El visitante teclea en la terminal. */
  terminalKey(): void {
    this.crow.look();
    this.sound.play('key');
  }

  toggleSound(): void {
    this.sound.toggle();
  }

  /** Reacción a un ataque detectado en la terminal, en la URL o por el servidor. */
  attack(hit: AttackHit): Promise<void> {
    return this.attacks.react(hit);
  }

  attackLaugh(): void {
    this.attacks.laugh();
  }

  closeAttack(): void {
    this.attacks.close();
  }

  private enter(file: FileId): void {
    if (this.typing.claimFirstVisit()) this.typeFile(file, FIRST_TYPE_MS);
  }

  private transition(file: FileId): void {
    if (this.glitch.trigger()) this.sound.play('glitch');
    this.typeFile(file, SWITCH_TYPE_MS);
  }

  private typeFile(file: FileId, durationMs: number): void {
    const model = this.workspace().files.find((f) => f.id === file);
    if (model) this.typing.type(file, lineLengths(model), durationMs);
  }
}
