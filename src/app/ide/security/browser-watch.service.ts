import { DOCUMENT, DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nService } from '../../core/i18n/i18n.service';
import { detectAttack } from '../../core/security/attack-patterns';
import { EffectsService } from '../effects/effects.service';
import { say } from '../terminal/term-line';
import { TerminalService } from '../terminal/terminal.service';
import { consoleGreeting } from './console-greeting';
import { isDevtoolsShortcut } from './devtools-shortcut';
import { urlPayload } from './url-payload';

/**
 * Detectores del navegador fuera de la terminal: el saludo de la consola, el aviso al pulsar los
 * atajos de DevTools y los payloads en la URL. Nada de esto es hostil: no se bloquea ninguna tecla
 * (sin preventDefault), no se intenta detectar DevTools abierto y no se rompe la página.
 */
@Injectable({ providedIn: 'root' })
export class BrowserWatchService {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly i18n = inject(I18nService);
  private readonly terminal = inject(TerminalService);
  private readonly effects = inject(EffectsService);
  private started = false;
  private hinted = false;
  private readonly listener = (event: KeyboardEvent) => this.onKey(event);

  constructor() {
    // Si el inyector raíz se destruye (en las pruebas, entre una y otra) no queda el oyente vivo.
    inject(DestroyRef).onDestroy(() => this.doc.removeEventListener('keydown', this.listener));
  }

  /** Arranca una sola vez, después de hidratar. Fuera del navegador no hace nada. */
  start(): void {
    if (!this.browser || this.started) return;
    this.started = true;
    console.log(...consoleGreeting(this.i18n.content().attack.console));
    this.doc.addEventListener('keydown', this.listener);
    this.probeUrl();
  }

  /** El aviso sale una vez por visita: repetirlo en cada F12 sería ruido. */
  private onKey(event: KeyboardEvent): void {
    if (this.hinted || !isDevtoolsShortcut(event)) return;
    this.hinted = true;
    this.terminal.notice([say(this.i18n.content().attack.devtools, 'dim')]);
  }

  /**
   * Un payload en la URL (por ejemplo ?q=<script>) recibe la calavera. Después se quita de la
   * barra de direcciones con replaceState: recargar o compartir el enlace no la repite.
   */
  private probeUrl(): void {
    const { search, hash, pathname } = this.doc.location;
    const hit = detectAttack(urlPayload(search, hash));
    if (!hit) return;
    history.replaceState(history.state, '', pathname);
    void this.effects.attack(hit);
  }
}
