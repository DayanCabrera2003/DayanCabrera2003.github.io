import { Component, computed, inject, input } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Lang } from '../../../core/content/content.types';
import { I18nService, LANG_PATH } from '../../../core/i18n/i18n.service';
import { EditorStateService } from '../../editor/editor-state.service';
import { LintService } from '../../editor/lint/lint.service';
import { StatusCrowComponent } from '../../effects/crow/status-crow/status-crow';
import { EffectsService } from '../../effects/effects.service';
import { LiveValuesService } from '../../live/live-values.service';
import { PaletteService } from '../../palette/palette.service';
import { fill } from '../../terminal/term-line';
import { BottomPanelService } from '../bottom-panel/bottom-panel.service';

/**
 * Barra de estado: rama, posición del cursor, problemas del linter, hora de Asunción, idioma,
 * sonido, acceso a la paleta, lenguaje del archivo y el cuervo posado encima.
 */
@Component({
  selector: 'app-status-bar',
  standalone: true,
  imports: [RouterLink, UpperCasePipe, StatusCrowComponent],
  templateUrl: './status-bar.html',
  styleUrl: './status-bar.scss',
})
export class StatusBarComponent {
  readonly language = input.required<string>();
  protected readonly state = inject(EditorStateService);
  protected readonly i18n = inject(I18nService);
  protected readonly lint = inject(LintService);
  protected readonly effects = inject(EffectsService);
  protected readonly palette = inject(PaletteService);
  protected readonly panel = inject(BottomPanelService);
  private readonly live = inject(LiveValuesService);
  protected readonly langPath = LANG_PATH;
  protected readonly langs: Lang[] = ['es', 'en'];
  protected readonly clock = computed(() => this.live.time().slice(0, 5));
  protected readonly problemsLabel = computed(() => fill(this.i18n.content().effects.problems.statusLabel, { n: this.lint.count() }));
}
