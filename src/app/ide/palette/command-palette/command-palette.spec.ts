import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../../../core/i18n/i18n.service';
import { EditorStateService } from '../../editor/editor-state.service';
import { PaletteService } from '../palette.service';
import { CommandPaletteComponent } from './command-palette';

describe('CommandPaletteComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('es');
    TestBed.inject(PaletteService).open();
  });

  async function setup() {
    const fixture = TestBed.createComponent(CommandPaletteComponent);
    // Detección automática: los efectos de render (afterNextRender, afterRenderEffect) corren en cada tick.
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('input')!;
    const type = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const key = async (k: string) => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
      await fixture.whenStable();
    };
    return { fixture, el, input, type, key };
  }

  it('se abre como diálogo modal con la búsqueda enfocada', async () => {
    const { el, input } = await setup();
    expect(el.querySelector('dialog')?.open).toBeTrue();
    expect(el.querySelector('dialog')?.getAttribute('aria-label')).toBe('Paleta de comandos');
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute('role')).toBe('combobox');
  });

  it('filtra al escribir y marca la opción activa', async () => {
    const { el, input, type } = await setup();
    await type('work');
    const options = el.querySelectorAll('[role="option"]');
    expect(options[0].textContent).toContain('work.ts');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0].id);
  });

  it('las flechas mueven la selección y Enter ejecuta', async () => {
    const { el, input, type, key } = await setup();
    // "experience" coincide con el archivo y con el comando ./experience, en ese orden.
    await type('experience');
    const options = el.querySelectorAll('[role="option"]');
    await key('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[1].id);
    await key('ArrowUp');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0].id);
    await key('Enter');
    expect(TestBed.inject(PaletteService).isOpen()).toBeFalse();
    expect(TestBed.inject(EditorStateService).active()).toBe('experience.ts');
  });

  it('dice cuando nada coincide', async () => {
    const { el, type } = await setup();
    await type('zzzzqq');
    expect(el.querySelector('.palette__empty')?.textContent).toContain('nada coincide');
  });

  it('Esc cierra por el servicio', async () => {
    const { el } = await setup();
    el.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(TestBed.inject(PaletteService).isOpen()).toBeFalse();
  });
});
