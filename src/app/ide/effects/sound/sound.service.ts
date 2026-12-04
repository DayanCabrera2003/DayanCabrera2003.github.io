import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { glitchSound, hackSound, keyClick, laughSound } from './synth';

export const SOUND_KEY = 'portfolio.sound';

export type SoundName = 'key' | 'glitch' | 'hack' | 'laugh';

// Duraciones fijas de los sonidos largos de la calavera: los pitidos duran lo que tarda en
// teclearse su registro (unos 2,5 s) y la risa entra cuando termina.
const HACK_SECONDS = 2.6;
const LAUGH_COUNT = 14;
const LOOKAHEAD_SECONDS = 0.05;

/**
 * Sonido del sitio. Apagado por defecto: solo suena si el visitante lo activa, y esa elección se
 * guarda en localStorage como cualquier preferencia explícita (igual que el idioma).
 */
@Injectable({ providedIn: 'root' })
export class SoundService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly enabled = signal(false);
  private ctx: AudioContext | null = null;

  /**
   * Lee la preferencia guardada. Se llama después de hidratar y no en el constructor: el
   * prerender pinta el botón apagado y así la hidratación no encuentra diferencias.
   */
  restore(): void {
    if (!this.browser) return;
    try {
      this.enabled.set(localStorage.getItem(SOUND_KEY) === 'on');
    } catch {
      // Sin almacenamiento el sonido queda apagado, que es el valor por defecto.
    }
  }

  /** Cambia la preferencia. Se llama desde un clic, que es lo que permite crear el AudioContext. */
  toggle(): void {
    const on = !this.enabled();
    this.enabled.set(on);
    if (!this.browser) return;
    try {
      localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
    } catch {
      // Con el almacenamiento bloqueado la elección vale solo para esta visita.
    }
    if (on) this.context();
  }

  play(name: SoundName): void {
    if (!this.enabled()) return;
    const ctx = this.context();
    if (!ctx) return;
    const schedule = () => {
      // Se programa un poco en el futuro: con la latencia de audio de Linux, un sonido de pocos
      // milisegundos programado en currentTime ya pasó cuando el motor lo procesa y no suena.
      const at = ctx.currentTime + LOOKAHEAD_SECONDS;
      if (name === 'key') keyClick(ctx, at);
      else if (name === 'glitch') glitchSound(ctx, at);
      else if (name === 'hack') hackSound(ctx, at, HACK_SECONDS);
      else laughSound(ctx, at, LAUGH_COUNT);
    };
    // Un contexto suspendido no avanza: se programa cuando termina de reanudarse.
    if (ctx.state === 'suspended') {
      ctx.resume().then(schedule, (error: unknown) => console.warn('No se pudo reanudar el audio.', error));
    } else {
      schedule();
    }
  }

  /**
   * Corta en seco todo lo que esté sonando (la calavera se cerró antes de terminar su risa).
   * Cerrar el contexto detiene todos sus nodos; el próximo sonido crea uno nuevo.
   */
  stop(): void {
    const ctx = this.ctx;
    this.ctx = null;
    if (!ctx) return;
    ctx.close().catch((error: unknown) => console.warn('No se pudo cerrar el audio; se descarta igual.', error));
  }

  /**
   * El contexto se crea la primera vez que hace falta. Si el navegador lo dejó suspendido (se creó
   * sin un gesto del visitante), se reanuda: play se llama desde teclas y clics, que sí cuentan.
   */
  private context(): AudioContext | null {
    if (!this.browser || typeof AudioContext === 'undefined') return null;
    try {
      this.ctx ??= new AudioContext();
      // Si stop() cierra el contexto mientras se reanuda, resume() se rechaza: no es un error real.
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch((error: unknown) => console.warn('No se pudo reanudar el audio.', error));
      }
      return this.ctx;
    } catch (error) {
      console.warn('No se pudo iniciar el audio; el sitio sigue sin sonido.', error);
      return null;
    }
  }
}
