import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { buildWorkspace } from '../../code-model/workspace';
import { COMMANDS } from '../../terminal/commands/registry';
import { fuzzyFilter } from '../fuzzy';
import { PaletteItem, paletteItems } from '../palette-items';
import { PaletteService } from '../palette.service';

/**
 * Diálogo de la paleta. Se crea al abrir y se destruye al cerrar, así cada apertura empieza con la
 * búsqueda vacía. Usa <dialog> con showModal: el navegador vuelve inerte el resto de la página,
 * encierra el foco y lo anuncia como diálogo modal. Dentro, la entrada es un combobox con su
 * lista de opciones (patrón de WAI-ARIA).
 */
@Component({
  selector: 'app-command-palette',
  standalone: true,
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.scss',
})
export class CommandPaletteComponent {
  protected readonly palette = inject(PaletteService);
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly query = signal('');
  protected readonly selected = signal(0);
  private readonly items = computed(() =>
    paletteItems(this.i18n.content(), buildWorkspace(this.i18n.content()), COMMANDS, this.i18n.lang()),
  );
  protected readonly results = computed(() => fuzzyFilter(this.query(), this.items(), (item) => item.label));
  protected readonly activeId = computed(() => {
    const item = this.results()[this.selected()];
    return item ? this.optionId(item) : null;
  });

  constructor() {
    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      this.input().nativeElement.focus();
    });
    inject(DestroyRef).onDestroy(() => {
      const dialog = this.dialog().nativeElement;
      if (dialog.open) dialog.close();
      this.palette.restoreFocus();
    });
  }

  protected optionId(item: PaletteItem): string {
    return `palette-${item.id}`;
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.selected.set(0);
  }

  protected onKey(event: KeyboardEvent): void {
    const list = this.results();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!list.length) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.selected.set((this.selected() + step + list.length) % list.length);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const item = list[this.selected()];
      if (item) this.palette.run(item);
    }
  }

  /** Esc: el navegador dispara cancel; se cierra por el servicio para que el estado sea uno solo. */
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.palette.close();
  }

  /** Un clic que llega al propio diálogo cayó en el fondo, fuera del contenido: cierra. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.palette.close();
  }

  protected pick(item: PaletteItem): void {
    this.palette.run(item);
  }
}
