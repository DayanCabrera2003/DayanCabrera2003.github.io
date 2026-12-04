import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { buildWorkspace } from '../../code-model/workspace';
import { CodeViewComponent } from '../../editor/code-view/code-view';
import { EditorStateService } from '../../editor/editor-state.service';
import { HoverCardComponent } from '../../editor/hover-card/hover-card';
import { EffectsService } from '../../effects/effects.service';
import { FlashlightComponent } from '../../effects/flashlight/flashlight/flashlight';
import { GlitchDirective } from '../../effects/glitch/glitch.directive';
import { ScreensaverComponent } from '../../effects/screensaver/screensaver';
import { LastPushService } from '../../live/last-push.service';
import { LiveValuesService } from '../../live/live-values.service';
import { CommandPaletteComponent } from '../../palette/command-palette/command-palette';
import { PaletteShortcutDirective } from '../../palette/palette-shortcut.directive';
import { PaletteService } from '../../palette/palette.service';
import { BottomPanelComponent } from '../bottom-panel/bottom-panel';
import { ExplorerComponent } from '../explorer/explorer';
import { StatusBarComponent } from '../status-bar/status-bar';
import { TabBarComponent } from '../tab-bar/tab-bar';
import { SkullComponent } from '../../effects/attack/skull/skull';
import { BrowserWatchService } from '../../security/browser-watch.service';

/**
 * Layout del IDE: pestañas arriba, explorador y editor al medio, terminal y barra de estado abajo.
 * Todos los archivos se pintan siempre (los inactivos con hidden): así el HTML prerenderizado
 * lleva el contenido completo del sitio para quien no ejecuta JavaScript y para los buscadores.
 */
@Component({
  selector: 'app-ide-shell',
  standalone: true,
  imports: [
    TabBarComponent,
    ExplorerComponent,
    CodeViewComponent,
    HoverCardComponent,
    StatusBarComponent,
    BottomPanelComponent,
    FlashlightComponent,
    GlitchDirective,
    ScreensaverComponent,
    CommandPaletteComponent,
    SkullComponent,
    PaletteShortcutDirective,
  ],
  templateUrl: './ide-shell.html',
  styleUrl: './ide-shell.scss',
})
export class IdeShellComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(EditorStateService);
  protected readonly effects = inject(EffectsService);
  protected readonly palette = inject(PaletteService);
  private readonly live = inject(LiveValuesService);
  private readonly push = inject(LastPushService);
  private readonly watch = inject(BrowserWatchService);

  protected readonly workspace = computed(() => buildWorkspace(this.i18n.content()));
  protected readonly activeFile = computed(
    () => this.workspace().files.find((f) => f.id === this.state.active()) ?? this.workspace().files[0],
  );
  protected readonly menuOpen = signal(false);

  constructor() {
    // Reloj, efectos y último push arrancan después de hidratar: el prerender no los ejecuta y así
    // el HTML del servidor coincide con el primer render del navegador.
    afterNextRender(() => {
      this.live.start();
      this.effects.start();
      void this.push.load();
      this.watch.start();
    });
  }
}
