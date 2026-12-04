import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CONTENT_ES } from '../../../core/content/content.es';
import { I18nService } from '../../../core/i18n/i18n.service';
import { buildWorkspace } from '../../code-model/workspace';
import { AutotypeService } from '../../effects/autotype/autotype.service';
import { lineLengths } from '../../effects/autotype/typing';
import { GhostCursorService } from '../../effects/ghost/ghost-cursor.service';
import { MotionService } from '../../effects/motion.service';
import { EditorStateService } from '../editor-state.service';
import { CodeViewComponent } from './code-view';

describe('CodeViewComponent', () => {
  let fixture: ComponentFixture<CodeViewComponent>;
  const ws = buildWorkspace(CONTENT_ES);

  beforeEach(() => {
    TestBed.inject(I18nService).setLang('es');
    fixture = TestBed.createComponent(CodeViewComponent);
    fixture.componentRef.setInput('file', ws.files[0]);
    fixture.componentRef.setInput('symbols', ws.symbols);
    fixture.componentRef.setInput('active', true);
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;

  it('pinta una línea numerada por cada línea del archivo', () => {
    expect(el().querySelectorAll('.line').length).toBe(ws.files[0].lines.length);
    expect(el().querySelector('.ln')?.textContent?.trim()).toBe('1');
  });

  it('pinta las referencias como botones que abren la definición', () => {
    const state = TestBed.inject(EditorStateService);
    const btn = el().querySelector<HTMLButtonElement>('button.tk--ref')!;
    expect(btn.textContent).toBe('IMMUNA');
    btn.click();
    expect(state.active()).toBe('work.ts');
    expect(state.flash()?.line).toBe(ws.symbols['IMMUNA'].line);
  });

  it('el clic en una referencia deja el cursor en la línea destino y no en la de origen', () => {
    const state = TestBed.inject(EditorStateService);
    el().querySelector<HTMLButtonElement>('button.tk--ref')!.click();
    expect(state.cursor().line).toBe(ws.symbols['IMMUNA'].line + 1);
  });

  it('el clic en una línea mueve el cursor a esa línea', () => {
    const state = TestBed.inject(EditorStateService);
    el().querySelectorAll<HTMLElement>('.line')[2].click();
    expect(state.cursor().line).toBe(3);
  });

  it('muestra la tarjeta del símbolo al enfocar la referencia', () => {
    const state = TestBed.inject(EditorStateService);
    el().querySelector<HTMLButtonElement>('button.tk--ref')!.dispatchEvent(new FocusEvent('focus'));
    expect(state.hover()?.title).toBe('const IMMUNA: CaseStudy');
  });

  it('marca el editor mientras se borra de broma y numera las líneas para escalonar la animación', () => {
    const state = TestBed.inject(EditorStateService);
    state.wiping.set(true);
    fixture.detectChanges();
    expect(el().querySelector('.code')?.classList.contains('code--wiping')).toBeTrue();
    expect((el().querySelectorAll<HTMLElement>('.line')[4]).style.getPropertyValue('--i')).toBe('4');
    state.wiping.set(false);
  });

  it('se oculta cuando el archivo no está activo', () => {
    fixture.componentRef.setInput('active', false);
    fixture.detectChanges();
    expect(el().querySelector('.code')?.hasAttribute('hidden')).toBeTrue();
  });

  it('mientras se teclea oculta las líneas que faltan sin sacarlas del DOM', () => {
    TestBed.inject(MotionService).reduced.set(false);
    const typing = TestBed.inject(AutotypeService);
    typing.type('dayan.ts', lineLengths(ws.files[0]), 5000);
    fixture.detectChanges();
    const lines = el().querySelectorAll<HTMLElement>('.line');
    expect(lines[0].classList.contains('line--typing')).toBeTrue();
    expect(lines[0].style.getPropertyValue('--typed')).toBe('0');
    expect(el().querySelectorAll('.line--pending').length).toBe(lines.length - 1);
    expect(el().querySelector('.code')?.getAttribute('aria-busy')).toBe('true');
    expect(el().textContent).toContain('Dayan Cabrera Corvo');
    typing.finish();
    fixture.detectChanges();
    expect(el().querySelectorAll('.line--pending').length).toBe(0);
    expect(el().querySelector('.code')?.hasAttribute('aria-busy')).toBeFalse();
  });

  it('coffee_today muestra el valor del cursor fantasma y su bandera', () => {
    const ghost = TestBed.inject(GhostCursorService);
    ghost.coffee.set(4);
    ghost.present.set(true);
    fixture.detectChanges();
    expect(el().querySelector('.tk--number')?.textContent).toBe('4');
    expect(el().querySelector('.ghost__flag')?.textContent).toBe('dayan');
    expect(el().querySelector('.tk--warn')).toBeNull();
  });

  it('más de 4 cafés subraya el valor y su tarjeta explica la regla', () => {
    TestBed.inject(GhostCursorService).coffee.set(5);
    fixture.detectChanges();
    const warn = el().querySelector<HTMLElement>('.tk--warn')!;
    expect(warn.textContent).toBe('5');
    expect(warn.getAttribute('tabindex')).toBe('0');
    warn.dispatchEvent(new FocusEvent('focus'));
    const state = TestBed.inject(EditorStateService);
    expect(state.hover()?.title).toContain('corvus-lint(no-excessive-caffeine)');
    expect(state.hover()?.body).toContain('coffee_today = 5');
  });
});
