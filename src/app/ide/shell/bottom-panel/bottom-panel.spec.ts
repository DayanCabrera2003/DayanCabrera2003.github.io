import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../core/i18n/i18n.service';
import { GhostCursorService } from '../../effects/ghost/ghost-cursor.service';
import { BottomPanelComponent } from './bottom-panel';
import { BottomPanelService } from './bottom-panel.service';

describe('BottomPanelComponent', () => {
  beforeEach(() => TestBed.inject(I18nService).setLang('es'));

  function setup() {
    const fixture = TestBed.createComponent(BottomPanelComponent);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('muestra la terminal y la pestaña PROBLEMAS con su contador', () => {
    const { el } = setup();
    expect(el.querySelector('#bottom-terminal')?.hasAttribute('hidden')).toBeFalse();
    expect(el.querySelector('#bottom-problems')?.hasAttribute('hidden')).toBeTrue();
    expect(el.querySelector('#bottom-tab-problems')?.textContent).toContain('PROBLEMAS 0');
  });

  it('el contador sigue al linter', () => {
    const { fixture, el } = setup();
    TestBed.inject(GhostCursorService).coffee.set(6);
    fixture.detectChanges();
    expect(el.querySelector('.bottom__count')?.textContent).toBe('1');
  });

  it('las flechas cambian de pestaña y la terminal no se destruye', () => {
    const { fixture, el } = setup();
    el.querySelector('#bottom-tab-terminal')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(TestBed.inject(BottomPanelService).view()).toBe('problems');
    expect(el.querySelector('#bottom-terminal')?.hasAttribute('hidden')).toBeTrue();
    expect(el.querySelector('#term-input')).not.toBeNull();
    expect(document.activeElement?.id).toBe('bottom-tab-problems');
  });
});
