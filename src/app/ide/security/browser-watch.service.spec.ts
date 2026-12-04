import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n.service';
import { EffectsService } from '../effects/effects.service';
import { TerminalService } from '../terminal/terminal.service';
import { BrowserWatchService } from './browser-watch.service';

describe('BrowserWatchService', () => {
  let watch: BrowserWatchService;
  let notice: jasmine.Spy;
  let attack: jasmine.Spy;
  const original = location.pathname + location.search;

  beforeEach(() => {
    TestBed.inject(I18nService).setLang('es');
    notice = spyOn(TestBed.inject(TerminalService), 'notice');
    attack = spyOn(TestBed.inject(EffectsService), 'attack').and.resolveTo();
    spyOn(console, 'log');
    watch = TestBed.inject(BrowserWatchService);
  });

  afterEach(() => history.replaceState(null, '', original));

  const press = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', { ...init, cancelable: true });
    document.dispatchEvent(event);
    return event;
  };

  it('saluda en la consola con la pista del comando escondido', () => {
    watch.start();
    expect(console.log).toHaveBeenCalledTimes(1);
    expect((console.log as jasmine.Spy).calls.argsFor(0)[0]).toContain('man corvo');
  });

  it('F12 deja un aviso en la terminal una sola vez y no bloquea la tecla', () => {
    watch.start();
    const first = press({ key: 'F12', code: 'F12' });
    press({ key: 'u', code: 'KeyU', ctrlKey: true });
    expect(first.defaultPrevented).toBeFalse();
    expect(notice).toHaveBeenCalledTimes(1);
  });

  it('un payload en la URL recibe la calavera y se quita de la barra de direcciones', () => {
    history.replaceState(null, '', `${location.pathname}?q=%3Cscript%3Ealert(1)%3C/script%3E`);
    watch.start();
    expect(attack).toHaveBeenCalledWith({ kind: 'xss', payload: 'q=<script>alert(1)</script>' });
    expect(location.search).toBe('');
  });

  it('una URL normal no hace nada', () => {
    history.replaceState(null, '', `${location.pathname}?utm_source=linkedin`);
    watch.start();
    expect(attack).not.toHaveBeenCalled();
  });
});
