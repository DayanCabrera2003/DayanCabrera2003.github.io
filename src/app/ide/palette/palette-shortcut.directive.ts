import { Directive, inject } from '@angular/core';
import { PaletteService } from './palette.service';

/**
 * Atajo global Ctrl+K (Cmd+K en Mac) para abrir y cerrar la paleta. Se cancela la acción por
 * defecto porque los navegadores usan ese atajo para su propia barra de búsqueda.
 */
@Directive({
  selector: '[appPaletteShortcut]',
  standalone: true,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class PaletteShortcutDirective {
  private readonly palette = inject(PaletteService);

  protected onKey(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    this.palette.toggle();
  }
}
