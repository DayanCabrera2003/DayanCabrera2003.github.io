import { Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { FacePlayerComponent } from '../../ascii/face-player/face-player';
import { noiseField } from '../flashlight/noise';

// Bloques y puntos: la pantalla parece deshacerse en caracteres.
const DISSOLVE_CHARS = '░▒▓█.:;  ';
const REFRESH_MS = 150;
const CHAR_W = 8;
const LINE_H = 16;

/**
 * Salvapantallas: la pantalla se disuelve en caracteres y la cara ASCII flota encima. Solo existe
 * mientras el visitante está inactivo; cerrarlo es asunto del servicio de inactividad, que
 * escucha cualquier tecla o movimiento.
 */
@Component({
  selector: 'app-screensaver',
  standalone: true,
  imports: [FacePlayerComponent],
  templateUrl: './screensaver.html',
  styleUrl: './screensaver.scss',
})
export class ScreensaverComponent {
  private readonly noise = viewChild.required<ElementRef<HTMLPreElement>>('noise');
  private readonly zone = inject(NgZone);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Fuera de Angular: el campo cambia muchas veces por segundo y no afecta a nada más.
      this.zone.runOutsideAngular(() => {
        const paint = () => {
          const cols = Math.ceil(innerWidth / CHAR_W);
          const rows = Math.ceil(innerHeight / LINE_H);
          this.noise().nativeElement.textContent = noiseField(rows, cols, DISSOLVE_CHARS);
        };
        paint();
        const timer = setInterval(paint, REFRESH_MS);
        destroyRef.onDestroy(() => clearInterval(timer));
      });
    });
  }
}
