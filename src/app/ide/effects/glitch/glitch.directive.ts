import { Directive, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { GlitchService } from './glitch.service';

/**
 * Aplica la clase .glitch al elemento cada vez que se pide un glitch. La animación vive en
 * _glitch.scss. La clase se deja puesta al terminar (la animación no tiene relleno, así que no
 * deja rastro) y se vuelve a poner forzando un reflow para que arranque de nuevo.
 */
@Directive({ selector: '[appGlitch]', standalone: true })
export class GlitchDirective {
  private readonly glitch = inject(GlitchService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  // El número con el que nació: un glitch pedido antes de existir este elemento no se repite.
  private seen = this.glitch.seq();

  constructor() {
    afterRenderEffect(() => {
      const seq = this.glitch.seq();
      if (seq === this.seen) return;
      this.seen = seq;
      const el = this.host.nativeElement;
      el.classList.remove('glitch');
      void el.offsetWidth;
      el.classList.add('glitch');
    });
  }
}
