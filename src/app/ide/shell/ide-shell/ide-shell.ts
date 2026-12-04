import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { buildWorkspace } from '../../code-model/workspace';
import { CodeViewComponent } from '../../editor/code-view/code-view';
import { EditorStateService } from '../../editor/editor-state.service';
import { HoverCardComponent } from '../../editor/hover-card/hover-card';
import { LiveValuesService } from '../../live/live-values.service';
import { ExplorerComponent } from '../explorer/explorer';
import { StatusBarComponent } from '../status-bar/status-bar';
import { TabBarComponent } from '../tab-bar/tab-bar';
import { TerminalPanelComponent } from '../../terminal/terminal-panel/terminal-panel';

/**
 * Layout del IDE: pestañas arriba, explorador y editor al medio, terminal y barra de estado abajo.
 * Todos los archivos se pintan siempre (los inactivos con hidden): así el HTML prerenderizado
 * lleva el contenido completo del sitio para quien no ejecuta JavaScript y para los buscadores.
 */
@Component({
  selector: 'app-ide-shell',
  standalone: true,
  imports: [TabBarComponent, ExplorerComponent, CodeViewComponent, HoverCardComponent, StatusBarComponent, TerminalPanelComponent],
  templateUrl: './ide-shell.html',
  styleUrl: './ide-shell.scss',
})
export class IdeShellComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(EditorStateService);
  private readonly live = inject(LiveValuesService);

  protected readonly workspace = computed(() => buildWorkspace(this.i18n.content()));
  protected readonly activeFile = computed(
    () => this.workspace().files.find((f) => f.id === this.state.active()) ?? this.workspace().files[0],
  );
  protected readonly menuOpen = signal(false);

  constructor() {
    afterNextRender(() => this.live.start());
  }
}
