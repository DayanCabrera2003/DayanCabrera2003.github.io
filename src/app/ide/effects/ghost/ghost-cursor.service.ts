import { Injectable, signal } from '@angular/core';
import { COFFEE_SEQUENCE, COFFEE_START } from '../../live/coffee';

// Cada cuánto vuelve el cursor fantasma, y los tiempos de una edición: aparece, borra el valor,
// escribe el nuevo y se va. Lento a propósito: es una sesión en vivo, no una animación.
export const GHOST_EVERY_MS = 6500;
export const GHOST_ERASE_MS = 500;
export const GHOST_WRITE_MS = 1100;
export const GHOST_LEAVE_MS = 2600;

/**
 * Cursor fantasma "dayan" que edita coffee_today cada cierto tiempo, como si Dayan estuviera
 * editando el archivo en vivo. Solo guarda estado; el editor lo pinta.
 */
@Injectable({ providedIn: 'root' })
export class GhostCursorService {
  readonly coffee = signal(COFFEE_START);
  /** El cursor está sobre el valor. */
  readonly present = signal(false);
  /** El valor está borrado, a punto de reescribirse. */
  readonly erased = signal(false);
  private next = 0;
  private interval: ReturnType<typeof setInterval> | undefined;
  private steps: Array<ReturnType<typeof setTimeout>> = [];

  /**
   * Arranca las visitas del cursor. Recibe una condición que se consulta en cada visita (archivo
   * abierto, movimiento reducido, pestaña visible): si no se cumple, esa visita se salta.
   */
  start(canEdit: () => boolean): void {
    if (this.interval !== undefined) return;
    this.interval = setInterval(() => {
      if (canEdit()) this.edit();
    }, GHOST_EVERY_MS);
  }

  /** Una edición completa. Si ya hay una en curso no empieza otra. */
  edit(): void {
    if (this.present()) return;
    this.present.set(true);
    const value = COFFEE_SEQUENCE[this.next++ % COFFEE_SEQUENCE.length];
    this.steps = [
      setTimeout(() => this.erased.set(true), GHOST_ERASE_MS),
      setTimeout(() => {
        this.coffee.set(value);
        this.erased.set(false);
      }, GHOST_WRITE_MS),
      setTimeout(() => this.present.set(false), GHOST_LEAVE_MS),
    ];
  }

  stop(): void {
    clearInterval(this.interval);
    this.interval = undefined;
    this.steps.forEach(clearTimeout);
    this.steps = [];
    this.present.set(false);
    this.erased.set(false);
  }
}
