import { Component, ElementRef, afterNextRender, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { FacePlayerComponent } from '../../ascii/face-player/face-player';
import { EffectsService } from '../../effects/effects.service';
import { suggest } from '../autocomplete';
import { COMMANDS } from '../commands/registry';
import { MAX_INPUT } from '../parser';
import { Seg } from '../term-line';
import { TerminalService } from '../terminal.service';

// Botones para celular, donde nadie quiere escribir comandos con el teclado táctil.
const CHIPS = ['./whoami', './work', './contact', './cv', './help'];

/** Panel de la terminal: salida, prompt con autocompletado e historial, y botones en celular. */
@Component({
  selector: 'app-terminal-panel',
  standalone: true,
  imports: [FacePlayerComponent],
  templateUrl: './terminal-panel.html',
  styleUrl: './terminal-panel.scss',
})
export class TerminalPanelComponent {
  protected readonly term = inject(TerminalService);
  protected readonly i18n = inject(I18nService);
  private readonly effects = inject(EffectsService);
  protected readonly chips = CHIPS;
  protected readonly maxInput = MAX_INPUT;
  protected readonly value = signal('');
  protected readonly selected = signal(0);
  protected readonly suggestions = computed(() => suggest(this.value(), COMMANDS));
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  constructor() {
    afterNextRender(() => void this.term.boot());
    // Después de pintar cada línea nueva se lleva la salida al final; se usa un efecto de
    // render y no un microtask para medir el alto ya con las líneas en el DOM.
    afterRenderEffect(() => {
      this.term.lines();
      const el = this.body().nativeElement;
      el.scrollTop = el.scrollHeight;
    });
  }

  protected description(name: string): string {
    return this.i18n.content().terminal.descriptions[name] ?? '';
  }

  protected onInput(event: Event): void {
    // Cada tecla llega al cuervo (gira la cabeza) y, si el visitante lo activó, suena.
    this.effects.terminalKey();
    this.value.set((event.target as HTMLInputElement).value);
    this.selected.set(0);
  }

  protected async onKey(event: KeyboardEvent): Promise<void> {
    // Con un comando en curso Enter no hace nada y se conserva lo escrito.
    if (event.key === 'Enter' && this.term.busy()) {
      event.preventDefault();
      return;
    }
    const list = this.suggestions();
    const el = this.input().nativeElement;
    if (list.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.selected.set((this.selected() + step + list.length) % list.length);
      return;
    }
    if (list.length && (event.key === 'Tab' || (event.key === 'Enter' && !this.isComplete(el.value)))) {
      event.preventDefault();
      this.setValue(list[this.selected()]);
      return;
    }
    if (event.key === 'Escape') {
      // La lista sale de value, no del contenido del input: vaciarlo la cierra sin borrar lo escrito.
      event.preventDefault();
      this.value.set('');
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.setValue(this.term.historyBack());
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.setValue(this.term.historyForward());
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const text = el.value;
      this.setValue('');
      await this.term.submit(text);
    }
  }

  protected async runChip(name: string): Promise<void> {
    await this.term.submit(name);
  }

  protected follow(s: Seg): void {
    this.term.follow(s);
  }

  /** Elegir una sugerencia con mouse o toque: la completa y deja el foco en la entrada. */
  protected pick(suggestion: string): void {
    this.setValue(suggestion);
    this.input().nativeElement.focus();
  }

  /**
   * Clic en el panel: enfoca la entrada, salvo que el visitante esté seleccionando texto o use
   * un dispositivo táctil, donde enfocar abriría el teclado sin que lo haya pedido.
   */
  protected focusInput(): void {
    if (matchMedia('(pointer: coarse)').matches) return;
    if (!getSelection()?.toString()) this.input().nativeElement.focus();
  }

  private isComplete(text: string): boolean {
    return COMMANDS.some((c) => c.name === text.trim());
  }

  private setValue(text: string): void {
    this.input().nativeElement.value = text;
    this.value.set(text);
  }
}
