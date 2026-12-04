import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CONTENT_ES } from '../../core/content/content.es';
import { I18nService } from '../../core/i18n/i18n.service';
import { buildWorkspace } from '../code-model/workspace';
import { EditorStateService } from '../editor/editor-state.service';
import { BottomPanelService } from '../shell/bottom-panel/bottom-panel.service';
import { COMMANDS } from '../terminal/commands/registry';
import { TerminalActionsService } from '../terminal/terminal-actions.service';
import { TerminalService } from '../terminal/terminal.service';
import { PaletteItem, paletteItems } from './palette-items';
import { PaletteService } from './palette.service';

describe('PaletteService', () => {
  let palette: PaletteService;
  let actions: jasmine.SpyObj<TerminalActionsService>;
  const items = paletteItems(CONTENT_ES, buildWorkspace(CONTENT_ES), COMMANDS, 'es');
  const item = (id: string) => items.find((i) => i.id === id) as PaletteItem;

  beforeEach(() => {
    actions = jasmine.createSpyObj<TerminalActionsService>('TerminalActionsService', ['download', 'openMail']);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: TerminalActionsService, useValue: actions }],
    });
    TestBed.inject(I18nService).setLang('es');
    TestBed.inject(TerminalService).instant = true;
    palette = TestBed.inject(PaletteService);
    palette.open();
  });

  it('abre un archivo y se cierra', () => {
    expect(palette.run(item('file-work.ts'))).toBeTrue();
    expect(TestBed.inject(EditorStateService).active()).toBe('work.ts');
    expect(palette.isOpen()).toBeFalse();
  });

  it('va a un símbolo', () => {
    palette.run(item('symbol-OkAction'));
    expect(TestBed.inject(EditorStateService).flash()?.file).toBe('work.ts');
  });

  it('ejecuta un comando en la terminal y la muestra', async () => {
    TestBed.inject(BottomPanelService).show('problems');
    palette.run(item('command-./help'));
    expect(TestBed.inject(BottomPanelService).view()).toBe('terminal');
    await Promise.resolve();
    const out = TestBed.inject(TerminalService).lines();
    expect(out.some((l) => l.kind === 'prompt' && l.input === './help')).toBeTrue();
  });

  it('con la terminal ocupada no ejecuta comandos y sigue abierta', () => {
    TestBed.inject(TerminalService).busy.set(true);
    expect(palette.canRun(item('command-./help'))).toBeFalse();
    expect(palette.run(item('command-./help'))).toBeFalse();
    expect(palette.isOpen()).toBeTrue();
  });

  it('descarga el CV y cambia de idioma navegando', () => {
    palette.run(item('cv'));
    expect(actions.download).toHaveBeenCalledWith(CONTENT_ES.terminal.cv.href);
    const nav = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    palette.open();
    palette.run(item('lang'));
    expect(nav).toHaveBeenCalledWith('/');
  });

  it('devuelve el foco a donde estaba', () => {
    palette.close();
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    palette.open();
    button.blur();
    palette.close();
    palette.restoreFocus();
    expect(document.activeElement).toBe(button);
    button.remove();
  });
});
