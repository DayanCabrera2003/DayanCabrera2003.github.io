import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../core/i18n/i18n.service';
import { GhostCursorService } from '../../effects/ghost/ghost-cursor.service';
import { LintService } from './lint.service';

describe('LintService', () => {
  it('cuenta solo advertencias y sigue el valor que escribe el cursor fantasma', () => {
    TestBed.inject(I18nService).setLang('es');
    const lint = TestBed.inject(LintService);
    const ghost = TestBed.inject(GhostCursorService);
    expect(lint.count()).toBe(0);
    expect(lint.caffeine()).toBeNull();
    ghost.coffee.set(6);
    expect(lint.count()).toBe(1);
    expect(lint.caffeine()?.message).toContain('coffee_today = 6');
  });
});
