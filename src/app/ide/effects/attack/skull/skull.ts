import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { skullFrame } from '../../../../core/security/skull-art';
import { fill } from '../../../terminal/term-line';
import { EffectsService } from '../../effects.service';
import { MotionService } from '../../motion.service';
import { AttackShow } from '../attack.service';
import { LogEntry, TICK_MS, laughText, logAt, pickVariant, totalTicks } from '../skull-anim';

// La boca abre y cierra cada 190 ms; la animación se detiene después de un rato para no gastar CPU.
const JAW_MS = 190;
const ANIMATE_MS = 10000;

/**
 * Calavera de la reacción a ataques. <dialog> modal como la paleta: el navegador encierra el foco,
 * deja inerte el resto y lo anuncia como diálogo. Se cierra con un clic en cualquier parte o con
 * Esc. Todo lo que viene del visitante (el payload) se pinta con interpolación, como texto.
 *
 * El arte y el registro animado son decoración (aria-hidden); un lector de pantalla recibe el
 * mismo contenido completo en un párrafo oculto, enlazado con aria-describedby.
 */
@Component({
  selector: 'app-skull',
  standalone: true,
  templateUrl: './skull.html',
  styleUrl: './skull.scss',
})
export class SkullComponent {
  readonly show = input.required<AttackShow>();

  private readonly i18n = inject(I18nService);
  private readonly effects = inject(EffectsService);
  private readonly motion = inject(MotionService);
  private readonly doc = inject(DOCUMENT);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly t = computed(() => this.i18n.content().attack);
  protected readonly jawOpen = signal(false);
  private readonly beat = signal(0);
  private readonly tick = signal(0);

  protected readonly frame = computed(() => skullFrame(this.jawOpen()));
  protected readonly laugh = computed(() => laughText(this.t().laugh, this.beat()));
  protected readonly glitch = computed(() => this.jawOpen() && this.beat() % 4 === 1);
  protected readonly alert = computed(() => fill(this.t().alert, { kind: this.t().names[this.show().kind] }));
  protected readonly variant = computed(() => pickVariant(this.t().variants[this.show().kind], this.show().seed));
  private readonly entries = computed<LogEntry[]>(() => [
    { label: this.t().analyzing, value: `"${this.show().payload}"`, note: this.t().classic },
    ...this.variant().checks.map(([label, value]) => ({ label, value })),
  ]);
  protected readonly log = computed(() => logAt(this.entries(), this.tick()));
  protected readonly done = computed(() => this.tick() >= totalTicks(this.entries().length));
  protected readonly summary = computed(() =>
    [this.alert(), ...this.entries().map((e) => `${e.label}: ${e.value}`), ...this.variant().outro].join('. '),
  );

  // Adónde vuelve el foco al cerrar: normalmente la entrada de la terminal.
  private readonly returnFocus: HTMLElement | null;

  constructor() {
    const active = this.doc.activeElement;
    this.returnFocus = active instanceof HTMLElement ? active : null;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      if (this.motion.reduced()) {
        // Sin animación: el registro aparece entero y la boca queda cerrada.
        this.tick.set(totalTicks(this.entries().length));
        this.effects.attackLaugh();
        return;
      }
      const typing = setInterval(() => {
        this.tick.update((t) => t + 1);
        if (this.done()) {
          clearInterval(typing);
          this.effects.attackLaugh();
        }
      }, TICK_MS);
      const jaw = setInterval(() => {
        this.jawOpen.update((open) => !open);
        this.beat.update((b) => b + 1);
      }, JAW_MS);
      const stop = setTimeout(() => {
        clearInterval(jaw);
        this.jawOpen.set(false);
      }, ANIMATE_MS);
      destroyRef.onDestroy(() => {
        clearInterval(typing);
        clearInterval(jaw);
        clearTimeout(stop);
      });
    });

    destroyRef.onDestroy(() => {
      const dialog = this.dialog().nativeElement;
      if (dialog.open) dialog.close();
      if (this.returnFocus?.isConnected) this.returnFocus.focus();
    });
  }

  /** Cualquier clic dentro del diálogo lo cierra, también el del botón. */
  protected close(): void {
    this.effects.closeAttack();
  }

  /** Esc: el navegador dispara cancel; se cierra por el servicio para que el estado sea uno solo. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }
}
