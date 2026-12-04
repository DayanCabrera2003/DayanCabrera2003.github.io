import { TestBed } from '@angular/core/testing';
import { SOUND_KEY, SoundService } from './sound.service';

describe('SoundService', () => {
  beforeEach(() => localStorage.removeItem(SOUND_KEY));
  afterEach(() => localStorage.removeItem(SOUND_KEY));

  it('está apagado por defecto', () => {
    const sound = TestBed.inject(SoundService);
    sound.restore();
    expect(sound.enabled()).toBeFalse();
  });

  it('guarda la elección y la recupera después de hidratar', () => {
    TestBed.inject(SoundService).toggle();
    expect(localStorage.getItem(SOUND_KEY)).toBe('on');
    TestBed.resetTestingModule();
    const again = TestBed.inject(SoundService);
    expect(again.enabled()).toBeFalse();
    again.restore();
    expect(again.enabled()).toBeTrue();
  });

  it('apagado no crea ningún contexto de audio', () => {
    const spy = spyOn(window, 'AudioContext').and.callThrough();
    TestBed.inject(SoundService).play('key');
    expect(spy).not.toHaveBeenCalled();
  });

  it('stop corta lo que suena cerrando el contexto, y el próximo sonido crea otro', () => {
    const sound = TestBed.inject(SoundService);
    // El espía de close va primero: al espiar el constructor, window.AudioContext deja de ser la clase.
    const close = spyOn(AudioContext.prototype, 'close').and.callThrough();
    const created = spyOn(window, 'AudioContext').and.callThrough();
    sound.toggle();
    sound.play('hack');
    sound.stop();
    expect(close).toHaveBeenCalledTimes(1);
    sound.play('key');
    expect(created).toHaveBeenCalledTimes(2);
    sound.stop();
  });

  // Chrome headless deja el contexto suspendido (no hay gesto real) y resume() no termina nunca:
  // las pruebas fingen el estado y la reanudación para comprobar cuándo se programa cada sonido.
  it('programa cada sonido con margen sobre el reloj del audio', async () => {
    spyOnProperty(AudioContext.prototype, 'state', 'get').and.returnValue('running');
    const sound = TestBed.inject(SoundService);
    const margins: number[] = [];
    spyOn(OscillatorNode.prototype, 'start').and.callFake(function (this: OscillatorNode, when = 0) {
      margins.push(when - this.context.currentTime);
    });
    // start está fingido: stop real fallaría sobre un oscilador que nunca arrancó.
    spyOn(OscillatorNode.prototype, 'stop');
    sound.toggle();
    sound.play('key');
    for (let i = 0; i < 50 && !margins.length; i++) await new Promise((r) => setTimeout(r, 10));
    expect(margins.length).toBeGreaterThan(0);
    expect(Math.min(...margins)).toBeGreaterThanOrEqual(0.04);
    sound.stop();
  });

  it('con el contexto suspendido espera a que se reanude antes de programar', async () => {
    spyOnProperty(AudioContext.prototype, 'state', 'get').and.returnValue('suspended');
    let resumed!: () => void;
    spyOn(AudioContext.prototype, 'resume').and.returnValue(new Promise<void>((r) => (resumed = r)));
    const start = spyOn(OscillatorNode.prototype, 'start');
    spyOn(OscillatorNode.prototype, 'stop');
    const sound = TestBed.inject(SoundService);
    sound.toggle();
    sound.play('key');
    await Promise.resolve();
    expect(start).not.toHaveBeenCalled();
    resumed();
    await new Promise((r) => setTimeout(r));
    expect(start).toHaveBeenCalled();
    sound.stop();
  });

  it('stop sin nada sonando no hace nada', () => {
    expect(() => TestBed.inject(SoundService).stop()).not.toThrow();
  });
});
