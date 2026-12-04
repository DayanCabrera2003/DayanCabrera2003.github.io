import { Component, computed, inject, input } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Lang } from '../../../core/content/content.types';
import { I18nService, LANG_PATH } from '../../../core/i18n/i18n.service';
import { EditorStateService } from '../../editor/editor-state.service';
import { LiveValuesService } from '../../live/live-values.service';

/** Barra de estado: rama, posición del cursor, hora de Asunción, idioma del sitio y del archivo. */
@Component({
  selector: 'app-status-bar',
  standalone: true,
  imports: [RouterLink, UpperCasePipe],
  templateUrl: './status-bar.html',
  styleUrl: './status-bar.scss',
})
export class StatusBarComponent {
  readonly language = input.required<string>();
  protected readonly state = inject(EditorStateService);
  protected readonly i18n = inject(I18nService);
  private readonly live = inject(LiveValuesService);
  protected readonly langPath = LANG_PATH;
  protected readonly langs: Lang[] = ['es', 'en'];
  protected readonly clock = computed(() => this.live.time().slice(0, 5));
}
