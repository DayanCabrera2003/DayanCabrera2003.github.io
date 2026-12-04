import { Injectable, inject, signal } from '@angular/core';
import { MotionService } from '../motion.service';
import { CrowPose } from './crow-art';

// Parpadea muy de vez en cuando, y mira a la terminal un rato después de cada tecla.
const BLINK_MIN_MS = 6000;
const BLINK_MAX_MS = 14000;
const BLINK_MS = 160;
const LOOK_MS = 1500;

/** Cuántos cuervos hay posados: la reacción a ataques suma más (los cuervos acosan en grupo). */
export type Flock = 1 | 3 | 5;

/**
 * Estado del cuervo de la barra de estado. Con movimiento reducido no parpadea ni gira la cabeza:
 * queda un cuadro fijo y solo puede cambiar el color del ojo.
 */
@Injectable({ providedIn: 'root' })
export class CrowService {
  private readonly motion = inject(MotionService);
  readonly pose = signal<CrowPose>('rest');
  readonly blinking = signal(false);
  /** Ojo rojo: lo enciende la reacción a ataques justo antes de la calavera. */
  readonly alarm = signal(false);
  readonly flock = signal<Flock>(1);
  private blinkTimer: ReturnType<typeof setTimeout> | undefined;
  private lookTimer: ReturnType<typeof setTimeout> | undefined;

  /** Programa los parpadeos. Recibe un generador aleatorio inyectable para las pruebas. */
  start(rand: () => number = Math.random): void {
    if (this.blinkTimer !== undefined) return;
    const schedule = () => {
      this.blinkTimer = setTimeout(() => {
        if (!this.motion.reduced()) {
          this.blinking.set(true);
          setTimeout(() => this.blinking.set(false), BLINK_MS);
        }
        schedule();
      }, BLINK_MIN_MS + rand() * (BLINK_MAX_MS - BLINK_MIN_MS));
    };
    schedule();
  }

  /** El visitante escribe en la terminal: el cuervo gira la cabeza hacia ella un momento. */
  look(): void {
    if (this.motion.reduced()) return;
    this.pose.set('look');
    clearTimeout(this.lookTimer);
    this.lookTimer = setTimeout(() => this.pose.set('rest'), LOOK_MS);
  }

  stop(): void {
    clearTimeout(this.blinkTimer);
    clearTimeout(this.lookTimer);
    this.blinkTimer = undefined;
    this.pose.set('rest');
    this.blinking.set(false);
  }
}
