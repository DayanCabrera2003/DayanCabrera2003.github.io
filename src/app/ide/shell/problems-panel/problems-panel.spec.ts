import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../core/i18n/i18n.service';
import { EditorStateService } from '../../editor/editor-state.service';
import { liveLine } from '../../editor/lint/corvus-lint';
import { dayanFile } from '../../code-model/dayan-file';
import { CONTENT_ES } from '../../../core/content/content.es';
import { GhostCursorService } from '../../effects/ghost/ghost-cursor.service';
import { ProblemsPanelComponent } from './problems-panel';

describe('ProblemsPanelComponent', () => {
  beforeEach(() => TestBed.inject(I18nService).setLang('es'));

  it('sin advertencias lo dice, y muestra la nota del linter', () => {
    const fixture = TestBed.createComponent(ProblemsPanelComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.problems__empty')?.textContent).toContain('Sin problemas');
    expect(el.textContent).toContain('corvus-lint(no-afterthought)');
  });

  it('el clic en una advertencia lleva a su línea', () => {
    TestBed.inject(GhostCursorService).coffee.set(5);
    const fixture = TestBed.createComponent(ProblemsPanelComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.problems__item--warn')!.click();
    const state = TestBed.inject(EditorStateService);
    expect(state.active()).toBe('dayan.ts');
    expect(state.cursor().line).toBe(liveLine(dayanFile(CONTENT_ES), 'coffee') + 1);
  });
});
