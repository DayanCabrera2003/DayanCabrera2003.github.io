import { Component, ElementRef, inject, viewChildren } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { LintService } from '../../editor/lint/lint.service';
import { TerminalPanelComponent } from '../../terminal/terminal-panel/terminal-panel';
import { ProblemsPanelComponent } from '../problems-panel/problems-panel';
import { BottomPanelService, BottomView } from './bottom-panel.service';

const VIEWS: readonly BottomView[] = ['terminal', 'problems'];

/**
 * Panel inferior con dos pestañas, TERMINAL y PROBLEMAS, con el patrón de pestañas de WAI-ARIA.
 * La terminal se oculta con hidden y no se destruye: así conserva lo escrito y su salida.
 */
@Component({
  selector: 'app-bottom-panel',
  standalone: true,
  imports: [TerminalPanelComponent, ProblemsPanelComponent],
  templateUrl: './bottom-panel.html',
  styleUrl: './bottom-panel.scss',
})
export class BottomPanelComponent {
  protected readonly panel = inject(BottomPanelService);
  protected readonly lint = inject(LintService);
  protected readonly i18n = inject(I18nService);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected onKey(event: KeyboardEvent): void {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (VIEWS.indexOf(this.panel.view()) + step + VIEWS.length) % VIEWS.length;
    this.panel.show(VIEWS[next]);
    this.tabs()[next]?.nativeElement.focus();
  }
}
