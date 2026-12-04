import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LastPush } from '../../core/live/last-push';

const TIMEOUT_MS = 8000;

function isLastPush(data: unknown): data is LastPush {
  if (typeof data !== 'object' || data === null) return false;
  const d = data as Record<string, unknown>;
  return typeof d['repo'] === 'string' && typeof d['fecha'] === 'string' && !Number.isNaN(Date.parse(d['fecha']));
}

/**
 * Último push público de Dayan, para last_push en dayan.ts. undefined mientras no se pidió o no
 * llegó (el editor muestra el valor neutro del prerender), null si /api/live falló (el editor
 * oculta el dato) y el push cuando llegó.
 */
@Injectable({ providedIn: 'root' })
export class LastPushService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly value = signal<LastPush | null | undefined>(undefined);
  private loaded = false;

  /** Pide el dato una sola vez. Se llama después de hidratar, como el reloj. */
  async load(): Promise<void> {
    if (!this.browser || this.loaded) return;
    this.loaded = true;
    try {
      const response = await fetch('/api/live', { signal: AbortSignal.timeout(TIMEOUT_MS) });
      const data: unknown = response.ok ? await response.json() : null;
      this.value.set(isLastPush(data) ? data : null);
    } catch (error) {
      // El dato es decorativo: si falla se oculta, y la consola dice por qué.
      console.warn(`/api/live no respondió: ${(error as Error).name}`);
      this.value.set(null);
    }
  }
}
