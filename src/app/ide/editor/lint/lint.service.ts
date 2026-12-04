import { Injectable, computed, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { dayanFile } from '../../code-model/dayan-file';
import { GhostCursorService } from '../../effects/ghost/ghost-cursor.service';
import { Diagnostic, RULE_CAFFEINE, corvusLint } from './corvus-lint';

/** Diagnósticos del linter, recalculados cuando cambia el idioma o el valor de coffee_today. */
@Injectable({ providedIn: 'root' })
export class LintService {
  private readonly i18n = inject(I18nService);
  private readonly ghost = inject(GhostCursorService);
  private readonly file = computed(() => dayanFile(this.i18n.content()));

  readonly diagnostics = computed<Diagnostic[]>(() => {
    const c = this.i18n.content();
    return corvusLint({ file: this.file(), coffee: this.ghost.coffee(), securityComment: c.ide.securityComment, text: c.effects.lint });
  });
  /** Lo que cuenta la pestaña PROBLEMAS: solo advertencias, las notas no son problemas. */
  readonly count = computed(() => this.diagnostics().filter((d) => d.severity === 'warning').length);
  /** El aviso sobre coffee_today, si lo hay, para subrayarlo en el editor. */
  readonly caffeine = computed(() => this.diagnostics().find((d) => d.rule === RULE_CAFFEINE) ?? null);
}
