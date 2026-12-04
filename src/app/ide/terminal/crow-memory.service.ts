import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FileId } from '../code-model/tokens';

export const CROW_KEY = 'portfolio.crow';
export const ASKED_KEY = 'portfolio.crow.asked';

export interface CrowMemory {
  lastVisit: string;
  lastFile: FileId;
  /** Intentos de ataque detectados; los suma la reacción a ataques. */
  attempts: number;
}

const FILES: readonly string[] = ['dayan.ts', 'work.ts', 'experience.ts', 'principles.md', 'contact.json'];

/**
 * "Nunca olvida una cara": si el visitante acepta, el sitio recuerda su última visita, el último
 * archivo que abrió y los intentos de ataque. Es opcional porque guardar datos que no hacen falta
 * para que el sitio funcione requiere consentimiento según la normativa europea: sin un sí
 * explícito no se guarda nada. Todo queda en el navegador; nada sale de él.
 */
@Injectable({ providedIn: 'root' })
export class CrowMemoryService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  /** Lo que había guardado al cargar la página, para darle la bienvenida. */
  readonly previous: CrowMemory | null = this.load();
  private current: CrowMemory | null = this.previous;

  /** Si hay que hacer la pregunta: nunca aceptó y no se le preguntó en esta sesión. */
  shouldAsk(): boolean {
    if (!this.browser || this.current) return false;
    try {
      return sessionStorage.getItem(ASKED_KEY) === null;
    } catch {
      return false;
    }
  }

  markAsked(): void {
    if (!this.browser) return;
    try {
      sessionStorage.setItem(ASKED_KEY, '1');
    } catch {
      // Sin sessionStorage se podría volver a preguntar; no es grave.
    }
  }

  accept(file: FileId): void {
    this.current = { lastVisit: new Date().toISOString(), lastFile: file, attempts: this.previous?.attempts ?? 0 };
    this.save();
  }

  /**
   * Suma un intento de ataque, solo si el visitante aceptó que se le recuerde: sin consentimiento
   * no se guarda ni esto. Es lo que el cuervo menciona en la próxima visita.
   */
  recordAttempt(): void {
    if (!this.current) return;
    this.current = { ...this.current, attempts: this.current.attempts + 1 };
    this.save();
  }

  /** Actualiza el último archivo, solo si el visitante aceptó. */
  track(file: FileId): void {
    if (!this.current) return;
    this.current = { ...this.current, lastVisit: new Date().toISOString(), lastFile: file };
    this.save();
  }

  /**
   * Borra lo guardado. No limpia la marca de "ya se preguntó": quien acaba de pedir que se le
   * olvide no debe recibir la misma pregunta justo después.
   */
  forget(): void {
    this.current = null;
    if (!this.browser) return;
    try {
      localStorage.removeItem(CROW_KEY);
    } catch {
      // Sin almacenamiento no hay nada guardado que borrar.
    }
    this.markAsked();
  }

  private load(): CrowMemory | null {
    if (!this.browser) return null;
    try {
      const data = JSON.parse(localStorage.getItem(CROW_KEY) ?? 'null') as Partial<CrowMemory> | null;
      if (!data || typeof data.lastVisit !== 'string' || !FILES.includes(String(data.lastFile))) return null;
      return { lastVisit: data.lastVisit, lastFile: data.lastFile as FileId, attempts: Number(data.attempts) || 0 };
    } catch {
      // Datos corruptos: se tratan como si no hubiera memoria.
      return null;
    }
  }

  private save(): void {
    if (!this.browser || !this.current) return;
    try {
      localStorage.setItem(CROW_KEY, JSON.stringify(this.current));
    } catch {
      // Con el almacenamiento bloqueado no se recuerda nada, que es lo seguro.
    }
  }
}
