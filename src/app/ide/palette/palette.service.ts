import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { I18nService, LANG_PATH } from '../../core/i18n/i18n.service';
import { EditorStateService } from '../editor/editor-state.service';
import { BottomPanelService } from '../shell/bottom-panel/bottom-panel.service';
import { TerminalActionsService } from '../terminal/terminal-actions.service';
import { TerminalService } from '../terminal/terminal.service';
import { PaletteItem } from './palette-items';

/**
 * Paleta de comandos: si está abierta, adónde vuelve el foco al cerrarla y qué hace cada
 * elemento. Las acciones reutilizan los servicios que ya existen; la paleta no tiene lógica
 * propia de editor, terminal ni idioma.
 */
@Injectable({ providedIn: 'root' })
export class PaletteService {
  private readonly doc = inject(DOCUMENT);
  private readonly editor = inject(EditorStateService);
  private readonly terminal = inject(TerminalService);
  private readonly actions = inject(TerminalActionsService);
  private readonly panel = inject(BottomPanelService);
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  readonly isOpen = signal(false);
  private returnFocus: HTMLElement | null = null;

  open(): void {
    if (this.isOpen()) return;
    const active = this.doc.activeElement;
    this.returnFocus = active instanceof HTMLElement ? active : null;
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  /**
   * Devuelve el foco a donde estaba antes de abrir. Lo llama el diálogo al destruirse, cuando ya
   * salió del DOM y el resto de la página dejó de estar inerte.
   */
  restoreFocus(): void {
    const el = this.returnFocus;
    this.returnFocus = null;
    if (el?.isConnected) el.focus();
  }

  /** Un comando de terminal no se puede lanzar mientras otro está en curso. */
  canRun(item: PaletteItem): boolean {
    return item.action.kind !== 'command' || !this.terminal.busy();
  }

  /** Ejecuta un elemento y cierra la paleta. Devuelve false si no se pudo; la paleta sigue abierta. */
  run(item: PaletteItem): boolean {
    if (!this.canRun(item)) return false;
    this.close();
    const action = item.action;
    switch (action.kind) {
      case 'file':
        this.editor.open(action.file);
        break;
      case 'symbol':
        this.editor.goTo(action.file, action.line);
        break;
      case 'command':
        this.panel.show('terminal');
        void this.terminal.submit(action.name);
        break;
      case 'lang':
        this.i18n.remember(action.lang);
        void this.router.navigateByUrl(LANG_PATH[action.lang]);
        break;
      case 'cv':
        this.actions.download(action.href);
        break;
    }
    return true;
  }
}
