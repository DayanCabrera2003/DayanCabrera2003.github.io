import { Component, inject, input, output } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { CodeFile, FileId } from '../../code-model/tokens';
import { EditorStateService } from '../../editor/editor-state.service';
import { NestService } from '../../terminal/nest.service';

/** Explorador de archivos. En celular es un cajón: avisa al elegir un archivo para que se cierre. */
@Component({
  selector: 'app-explorer',
  standalone: true,
  templateUrl: './explorer.html',
  styleUrl: './explorer.scss',
})
export class ExplorerComponent {
  readonly files = input.required<readonly CodeFile[]>();
  readonly picked = output<void>();
  protected readonly state = inject(EditorStateService);
  protected readonly i18n = inject(I18nService);
  protected readonly nest = inject(NestService);

  protected pick(id: FileId): void {
    this.state.open(id);
    this.picked.emit();
  }
}
