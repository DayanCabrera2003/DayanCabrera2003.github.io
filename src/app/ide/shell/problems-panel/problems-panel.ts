import { Component, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { EditorStateService } from '../../editor/editor-state.service';
import { Diagnostic } from '../../editor/lint/corvus-lint';
import { LintService } from '../../editor/lint/lint.service';

/** Lista de diagnósticos del linter. Cada uno lleva a su línea en el editor. */
@Component({
  selector: 'app-problems-panel',
  standalone: true,
  templateUrl: './problems-panel.html',
  styleUrl: './problems-panel.scss',
})
export class ProblemsPanelComponent {
  protected readonly lint = inject(LintService);
  protected readonly i18n = inject(I18nService);
  private readonly editor = inject(EditorStateService);

  protected open(d: Diagnostic): void {
    this.editor.goTo(d.file, d.line);
  }
}
