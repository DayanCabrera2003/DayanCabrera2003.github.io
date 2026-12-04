import { Injectable, computed, signal } from '@angular/core';
import { NEUTRAL_TIME, asuncionTime, isAsleep } from './asuncion-clock';

/** Valores del editor que cambian solos: la hora de Asunción y el estado que depende de ella. */
@Injectable({ providedIn: 'root' })
export class LiveValuesService {
  readonly time = signal(NEUTRAL_TIME);
  readonly asleep = computed(() => isAsleep(this.time()));
  private started = false;

  /**
   * Arranca el reloj. Se llama desde afterNextRender, que no corre al prerenderizar: así el HTML
   * lleva los valores neutros y la hidratación no encuentra diferencias con el del navegador.
   */
  start(): void {
    if (this.started) return;
    this.started = true;
    const tick = () => this.time.set(asuncionTime(new Date()));
    tick();
    setInterval(tick, 1000);
  }
}
