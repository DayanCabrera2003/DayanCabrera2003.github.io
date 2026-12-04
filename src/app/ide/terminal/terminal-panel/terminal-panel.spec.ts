import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TerminalService } from '../terminal.service';
import { TerminalPanelComponent } from './terminal-panel';

describe('TerminalPanelComponent', () => {
  it('con un comando en curso, Enter borra lo escrito y lo encola para después', async () => {
    TestBed.inject(I18nService).setLang('es');
    const term = TestBed.inject(TerminalService);
    term.instant = true;
    const fixture = TestBed.createComponent(TerminalPanelComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#term-input')!;
    await term.boot();
    // Un comando real en curso (con pausas) para que busy sea true de verdad.
    term.instant = false;
    const running = term.submit('./cv');
    expect(term.busy()).toBeTrue();

    input.value = './help';
    input.dispatchEvent(new Event('input'));
    // Con la lista de sugerencias abierta el primer Enter completa el comando; el segundo lo envía.
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(input.value).toBe('');

    await running;
    const prompts = term.lines().flatMap((l) => (l.kind === 'prompt' ? [l.input] : []));
    expect(prompts).toEqual(['./cv', './help']);
  });
});
