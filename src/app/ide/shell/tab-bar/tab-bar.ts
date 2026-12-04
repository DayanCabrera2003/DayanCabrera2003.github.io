import { Component, ElementRef, inject, input, viewChildren } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { CodeFile, fileSlug } from '../../code-model/tokens';
import { EditorStateService } from '../../editor/editor-state.service';

/**
 * Pestañas de archivos con el patrón de pestañas de WAI-ARIA: solo la activa entra en el orden
 * de tabulación y las flechas izquierda y derecha cambian de archivo.
 */
@Component({
  selector: 'app-tab-bar',
  standalone: true,
  templateUrl: './tab-bar.html',
  styleUrl: './tab-bar.scss',
})
export class TabBarComponent {
  readonly files = input.required<readonly CodeFile[]>();
  protected readonly state = inject(EditorStateService);
  protected readonly i18n = inject(I18nService);
  protected readonly slug = fileSlug;
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected onKey(event: KeyboardEvent, index: number): void {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const files = this.files();
    const next = (index + step + files.length) % files.length;
    this.state.open(files[next].id);
    this.tabs()[next]?.nativeElement.focus();
  }
}
