import { Injectable, inject, signal } from '@angular/core';
import { AttackHit, AttackKind } from '../../../core/security/attack-patterns';
import { CrowMemoryService } from '../../terminal/crow-memory.service';
import { CrowService } from '../crow/crow.service';
import { MotionService } from '../motion.service';
import { SoundService } from '../sound/sound.service';

// El ojo del cuervo se enciende un momento antes de la calavera, y la pantalla tiembla al abrirse.
export const ALARM_MS = 600;
export const SHAKE_MS = 500;

/** La calavera en pantalla. seed elige la versión del texto; id distingue una de la siguiente. */
export interface AttackShow {
  id: number;
  kind: AttackKind;
  payload: string;
  seed: number;
}

/**
 * Reacción a un ataque: ojo rojo, cuervos, temblor, sonido y calavera. Es solo un efecto: no
 * bloquea nada ni manda nada a ningún lado (la protección real está en el servidor y en la CSP).
 * El único dato que queda es el contador de intentos de la memoria del cuervo, y solo si el
 * visitante aceptó que se le recuerde.
 */
@Injectable({ providedIn: 'root' })
export class AttackService {
  private readonly crow = inject(CrowService);
  private readonly memory = inject(CrowMemoryService);
  private readonly sound = inject(SoundService);
  private readonly motion = inject(MotionService);

  readonly show = signal<AttackShow | null>(null);
  readonly shaking = signal(false);
  // Ataques de esta visita, solo en memoria: decide cuántos cuervos acuden.
  private attempts = 0;
  private nextId = 0;
  private shakeTimer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Reacciona a un ataque. Recibe lo detectado y un generador aleatorio (inyectable para las
   * pruebas); termina cuando la calavera ya está en pantalla. Si ya hay una abierta solo cuenta el
   * intento: el diálogo es modal y una segunda calavera encima no agrega nada.
   */
  async react(hit: AttackHit, rand: () => number = Math.random): Promise<void> {
    this.attempts++;
    this.memory.recordAttempt();
    this.crow.raise(this.attempts);
    if (this.show()) return;
    const reduced = this.motion.reduced();
    if (!reduced) await new Promise((resolve) => setTimeout(resolve, ALARM_MS));
    this.show.set({ id: this.nextId++, kind: hit.kind, payload: hit.payload, seed: rand() });
    if (!reduced) this.shake();
    this.sound.play('hack');
  }

  /** El registro terminó de teclearse: la calavera se ríe. */
  laugh(): void {
    this.sound.play('laugh');
  }

  close(): void {
    this.show.set(null);
    this.sound.stop();
    this.crow.calm();
  }

  private shake(): void {
    this.shaking.set(true);
    clearTimeout(this.shakeTimer);
    this.shakeTimer = setTimeout(() => this.shaking.set(false), SHAKE_MS);
  }
}
