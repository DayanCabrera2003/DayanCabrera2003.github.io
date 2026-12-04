import { Injectable, inject, signal } from '@angular/core';
import { MotionService } from '../motion.service';

/**
 * Glitch de transición (cambio de archivo, ir a una definición, cambio de idioma). Solo lleva la
 * cuenta de cuántos se pidieron: la directiva que lo pinta reacciona a cada número nuevo.
 */
@Injectable({ providedIn: 'root' })
export class GlitchService {
  private readonly motion = inject(MotionService);
  readonly seq = signal(0);

  /** Pide un glitch. Devuelve false si no se hizo por movimiento reducido. */
  trigger(): boolean {
    if (this.motion.reduced()) return false;
    this.seq.update((n) => n + 1);
    return true;
  }
}
