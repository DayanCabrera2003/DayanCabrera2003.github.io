import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n.service';
import { EditorStateService } from '../editor/editor-state.service';
import { TYPED_KEY } from './autotype/autotype.service';
import { CrowService } from './crow/crow.service';
import { EffectsService } from './effects.service';
import { GlitchService } from './glitch/glitch.service';
import { MotionService } from './motion.service';

describe('EffectsService', () => {
  let effects: EffectsService;
  let editor: EditorStateService;
  let glitch: GlitchService;

  function setup(reduced: boolean) {
    sessionStorage.removeItem(TYPED_KEY);
    TestBed.inject(MotionService).reduced.set(reduced);
    TestBed.inject(I18nService).setLang('es');
    effects = TestBed.inject(EffectsService);
    editor = TestBed.inject(EditorStateService);
    glitch = TestBed.inject(GlitchService);
    effects.start();
    TestBed.tick();
  }

  afterEach(() => effects.stop());

  it('la primera visita teclea el archivo de entrada, sin glitch', () => {
    setup(false);
    expect(effects.revealFor('dayan.ts')).toEqual({ line: 0, chars: 0 });
    expect(glitch.seq()).toBe(0);
  });

  it('en la misma sesión ya no teclea al entrar', () => {
    sessionStorage.setItem(TYPED_KEY, '1');
    TestBed.inject(MotionService).reduced.set(false);
    effects = TestBed.inject(EffectsService);
    glitch = TestBed.inject(GlitchService);
    effects.start();
    TestBed.tick();
    expect(effects.typingActive()).toBeFalse();
  });

  it('cambiar de archivo hace glitch y teclea rápido el nuevo', () => {
    setup(false);
    editor.open('work.ts');
    TestBed.tick();
    expect(glitch.seq()).toBe(1);
    expect(effects.revealFor('work.ts')).not.toBeNull();
    expect(effects.revealFor('dayan.ts')).toBeNull();
  });

  it('cambiar de idioma también es una transición', () => {
    setup(false);
    TestBed.inject(I18nService).setLang('en');
    TestBed.tick();
    expect(glitch.seq()).toBe(1);
  });

  it('con movimiento reducido no hay tecleo ni glitch', () => {
    setup(true);
    editor.open('work.ts');
    TestBed.tick();
    expect(effects.typingActive()).toBeFalse();
    expect(glitch.seq()).toBe(0);
  });

  it('teclear en la terminal hace mirar al cuervo', () => {
    setup(false);
    effects.terminalKey();
    expect(TestBed.inject(CrowService).pose()).toBe('look');
  });
});
