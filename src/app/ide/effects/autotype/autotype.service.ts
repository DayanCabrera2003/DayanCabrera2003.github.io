import { DOCUMENT, Injectable, NgZone, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FileId } from '../../code-model/tokens';
import { MotionService } from '../motion.service';
import { Reveal, revealAt, totalChars, typedAt } from './typing';

export const TYPED_KEY = 'portfolio.typed';

// Eventos con los que el visitante salta el tecleo. Cualquier intención de usar la página vale.
const SKIP_EVENTS = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;

/**
 * Tecleo del código en el editor. El texto completo siempre está en el DOM (viene del
 * prerender); el tecleo solo oculta con CSS lo que todavía no "se escribió", así quien no ejecuta
 * JavaScript o usa un lector de pantalla tiene todo el contenido.
 */
@Injectable({ providedIn: 'root' })
export class AutotypeService {
  private readonly doc = inject(DOCUMENT);
  private readonly motion = inject(MotionService);
  private readonly zone = inject(NgZone);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly typingFile = signal<FileId | null>(null);
  private readonly reveal = signal<Reveal | null>(null);
  /** True mientras hay un archivo tecleándose. */
  readonly active = computed(() => this.reveal() !== null);
  private frame = 0;
  private readonly skip = () => this.finish();

  /** Lo visible de un archivo, o null si se ve entero. */
  revealFor(file: FileId): Reveal | null {
    return this.typingFile() === file ? this.reveal() : null;
  }

  /**
   * Si esta es la primera vez en la sesión que se teclea al entrar, y lo deja anotado. Se usa
   * sessionStorage porque el tecleo largo solo tiene gracia una vez: al recargar ya no.
   */
  claimFirstVisit(): boolean {
    if (!this.browser) return false;
    try {
      if (sessionStorage.getItem(TYPED_KEY)) return false;
      sessionStorage.setItem(TYPED_KEY, '1');
      return true;
    } catch {
      // Sin sessionStorage no se puede saber si ya se vio: se prefiere no repetirlo.
      return false;
    }
  }

  /**
   * Teclea un archivo. Recibe su id, el largo de cada línea y cuánto debe durar. Con movimiento
   * reducido no hace nada: el archivo ya está entero.
   */
  type(file: FileId, lengths: readonly number[], durationMs: number): void {
    this.finish();
    if (!this.browser || this.motion.reduced()) return;
    const total = totalChars(lengths);
    const start = performance.now();
    this.typingFile.set(file);
    this.reveal.set(revealAt(lengths, 0));
    for (const name of SKIP_EVENTS) this.doc.addEventListener(name, this.skip, { capture: true, passive: true });
    const step = (now: number) => {
      const typed = typedAt(now - start, total, durationMs);
      if (typed >= total) {
        this.finish();
        return;
      }
      this.reveal.set(revealAt(lengths, typed));
      this.frame = requestAnimationFrame(step);
    };
    // Fuera de la zona: un requestAnimationFrame pendiente mantiene inestable la aplicación y la
    // hidratación retiene los clics que llegan durante el tecleo para reproducirlos al final,
    // con lo que se ejecutarían dos veces. Las señales siguen actualizando la vista.
    this.zone.runOutsideAngular(() => {
      this.frame = requestAnimationFrame(step);
    });
  }

  /** Muestra el archivo entero y suelta los oyentes. También es lo que hace saltar el tecleo. */
  finish(): void {
    if (!this.browser) return;
    cancelAnimationFrame(this.frame);
    for (const name of SKIP_EVENTS) this.doc.removeEventListener(name, this.skip, { capture: true });
    this.reveal.set(null);
    this.typingFile.set(null);
  }
}
