import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { MotionService } from '../../motion.service';
import { noiseField } from '../noise';

// Cada cuánto cambia el campo mientras el puntero está encima.
const REFRESH_MS = 260;
// Tamaño aproximado de un carácter con la fuente del editor: alcanza para cubrir el área.
const CHAR_W = 7;
const LINE_H = 18;

/**
 * Linterna: un campo de caracteres tenues detrás del editor que solo se ve alrededor del puntero.
 * Todo corre fuera de Angular y escribe con textContent y variables CSS: es decoración pura y no
 * debe disparar detección de cambios en cada movimiento del mouse.
 */
@Component({
  selector: 'app-flashlight',
  standalone: true,
  templateUrl: './flashlight.html',
  styleUrl: './flashlight.scss',
})
export class FlashlightComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly field = viewChild.required<ElementRef<HTMLPreElement>>('field');
  private readonly motion = inject(MotionService);
  private readonly zone = inject(NgZone);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Sin puntero fino (celulares) no hay nada que seguir.
      if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const area = this.host.nativeElement.parentElement;
      if (!area) return;
      const move = (event: PointerEvent) => this.move(event);
      const leave = () => this.leave();
      this.zone.runOutsideAngular(() => {
        area.addEventListener('pointermove', move, { passive: true });
        area.addEventListener('pointerleave', leave);
      });
      destroyRef.onDestroy(() => {
        area.removeEventListener('pointermove', move);
        area.removeEventListener('pointerleave', leave);
        clearInterval(this.timer);
      });
    });
  }

  private move(event: PointerEvent): void {
    if (this.motion.reduced()) {
      this.leave();
      return;
    }
    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    if (this.timer === undefined) {
      this.refresh();
      this.timer = setInterval(() => this.refresh(), REFRESH_MS);
    }
  }

  private leave(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.host.nativeElement.style.removeProperty('--mx');
    this.host.nativeElement.style.removeProperty('--my');
  }

  private refresh(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    this.field().nativeElement.textContent = noiseField(Math.ceil(rect.height / LINE_H), Math.ceil(rect.width / CHAR_W));
  }
}
