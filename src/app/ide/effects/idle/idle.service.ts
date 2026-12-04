import { DOCUMENT, Injectable, NgZone, inject, signal } from '@angular/core';

// Segundos sin interacción antes del salvapantallas, y cada cuánto se revisa.
export const IDLE_MS = 30_000;
const CHECK_MS = 1000;
const ACTIVITY_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;

/**
 * Detecta inactividad para el salvapantallas. Los oyentes corren fuera de Angular porque
 * pointermove llega decenas de veces por segundo; solo se toca la señal cuando cambia. Mide con
 * Date.now() y no con performance.now() para que los relojes simulados de las pruebas lo muevan.
 */
@Injectable({ providedIn: 'root' })
export class IdleService {
  private readonly doc = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  readonly idle = signal(false);
  private last = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly wake = () => this.activity();

  /**
   * Empieza a vigilar. Recibe una condición que debe cumplirse para dormir (por ejemplo, sin
   * movimiento reducido y con la pestaña visible).
   */
  start(canSleep: () => boolean): void {
    if (this.timer !== undefined) return;
    this.last = Date.now();
    this.zone.runOutsideAngular(() => {
      // scroll no burbujea: se escucha en captura para enterarse del scroll de cualquier panel.
      for (const name of ACTIVITY_EVENTS) this.doc.addEventListener(name, this.wake, { capture: true, passive: true });
      this.timer = setInterval(() => {
        if (!this.idle() && Date.now() - this.last >= IDLE_MS && canSleep()) {
          this.zone.run(() => this.idle.set(true));
        }
      }, CHECK_MS);
    });
  }

  /** Cualquier señal de vida: reinicia la cuenta y cierra el salvapantallas si estaba abierto. */
  activity(): void {
    this.last = Date.now();
    if (this.idle()) this.zone.run(() => this.idle.set(false));
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    for (const name of ACTIVITY_EVENTS) this.doc.removeEventListener(name, this.wake, { capture: true });
    this.idle.set(false);
  }
}
