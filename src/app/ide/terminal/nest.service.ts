import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const NEST_KEY = 'portfolio.nest';

/**
 * Objetos brillantes que el visitante encontró (un comando escondido cada uno). Los cuervos
 * coleccionan cosas brillantes; aquí son archivos .shiny en ~/.nest. Se guarda en localStorage
 * como estado de juego del propio visitante y lo borra ./forget.
 */
@Injectable({ providedIn: 'root' })
export class NestService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly found = signal<string[]>(this.load());

  /** Agrega un objeto. Devuelve true si es nuevo. */
  collect(id: string): boolean {
    if (this.found().includes(id)) return false;
    this.found.set([...this.found(), id]);
    this.save();
    return true;
  }

  clear(): void {
    this.found.set([]);
    if (this.browser) {
      try {
        localStorage.removeItem(NEST_KEY);
      } catch {
        // Sin almacenamiento no hay nada guardado que borrar.
      }
    }
  }

  private load(): string[] {
    if (!this.browser) return [];
    try {
      const data: unknown = JSON.parse(localStorage.getItem(NEST_KEY) ?? '[]');
      return Array.isArray(data) && data.every((x) => typeof x === 'string') ? data : [];
    } catch {
      // Datos corruptos o almacenamiento bloqueado: se empieza con el nido vacío.
      return [];
    }
  }

  private save(): void {
    if (!this.browser) return;
    try {
      localStorage.setItem(NEST_KEY, JSON.stringify(this.found()));
    } catch {
      // Con el almacenamiento bloqueado el nido vale solo para esta visita.
    }
  }
}
