import { Injectable, signal } from '@angular/core';

export type BottomView = 'terminal' | 'problems';

/**
 * Qué muestra el panel inferior. Es un servicio y no estado del componente porque también lo
 * cambian la barra de estado (contador de problemas) y la paleta (al ejecutar un comando).
 */
@Injectable({ providedIn: 'root' })
export class BottomPanelService {
  readonly view = signal<BottomView>('terminal');

  show(view: BottomView): void {
    this.view.set(view);
  }
}
