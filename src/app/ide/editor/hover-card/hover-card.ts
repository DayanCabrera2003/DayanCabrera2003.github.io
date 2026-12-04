import { Component, inject } from '@angular/core';
import { EditorStateService } from '../editor-state.service';

/**
 * Tarjeta tipo IntelliSense. Hay una sola para todo el editor y siempre está en el DOM (oculta
 * cuando no hay nada que mostrar), porque las referencias apuntan a ella con aria-describedby.
 */
@Component({
  selector: 'app-hover-card',
  standalone: true,
  templateUrl: './hover-card.html',
  styleUrl: './hover-card.scss',
})
export class HoverCardComponent {
  protected readonly state = inject(EditorStateService);
}
