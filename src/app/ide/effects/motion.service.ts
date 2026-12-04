import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Preferencia de movimiento reducido del visitante. Todos los efectos la consultan aquí antes de
 * animar, y se actualiza si el visitante la cambia con la página abierta.
 *
 * Fuera del navegador vale true: al prerenderizar ningún efecto debe arrancar.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly reduced = signal(true);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced.set(query.matches);
    query.addEventListener('change', (event) => this.reduced.set(event.matches));
  }
}
