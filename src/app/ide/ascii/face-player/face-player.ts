import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { FACE_ROWS } from '../face.data';
import { FaceRow, FaceState, nextFrame, staticFrame } from '../face-frame';

// Cuadros por segundo de la animación y cuánto dura: después queda fija para no gastar CPU.
const FRAME_MS = 70;
const ANIMATE_MS = 15000;

/** Reproduce la cara ASCII. Con movimiento reducido, o en el prerender, se muestra fija. */
@Component({
  selector: 'app-face-player',
  standalone: true,
  templateUrl: './face-player.html',
  styleUrl: './face-player.scss',
})
export class FacePlayerComponent {
  protected readonly rows = signal<FaceRow[]>(staticFrame(FACE_ROWS));

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const state: FaceState = { frame: 0, reveal: 0, burst: 0 };
      const timer = setInterval(() => this.rows.set(nextFrame(FACE_ROWS, state)), FRAME_MS);
      const stop = setTimeout(() => {
        clearInterval(timer);
        this.rows.set(staticFrame(FACE_ROWS));
      }, ANIMATE_MS);
      destroyRef.onDestroy(() => {
        clearInterval(timer);
        clearTimeout(stop);
      });
    });
  }
}
