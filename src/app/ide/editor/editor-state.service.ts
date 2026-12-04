import { Injectable, signal } from '@angular/core';
import { FileId } from '../code-model/tokens';

/** Contenido y posición de la tarjeta tipo IntelliSense, relativa al área del editor. */
export interface HoverInfo {
  title: string;
  body: string;
  hint?: string;
  top: number;
  left: number;
}

/**
 * Estado compartido del editor. Es un servicio raíz para que sobreviva al cambio de idioma:
 * / y /es son rutas distintas y recrean la página, pero el archivo abierto se mantiene.
 */
@Injectable({ providedIn: 'root' })
export class EditorStateService {
  readonly active = signal<FileId>('dayan.ts');
  /** Línea a resaltar tras ir a una definición. seq cambia en cada salto para repetir la animación. */
  readonly flash = signal<{ file: FileId; line: number; seq: number } | null>(null);
  /** Posición que muestra la barra de estado, en base 1 como en cualquier editor. */
  readonly cursor = signal({ line: 1, col: 1 });
  readonly hover = signal<HoverInfo | null>(null);
  /** Mientras es true, el editor muestra sus líneas desapareciendo (respuesta a rm -rf /). */
  readonly wiping = signal(false);
  private seq = 0;

  open(file: FileId): void {
    this.active.set(file);
    this.hover.set(null);
  }

  goTo(file: FileId, line: number): void {
    this.open(file);
    this.flash.set({ file, line, seq: ++this.seq });
    this.cursor.set({ line: line + 1, col: 1 });
  }
}
