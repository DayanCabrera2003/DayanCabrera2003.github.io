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

  it('stop sin nada sonando no hace nada', () => {
    expect(() => TestBed.inject(SoundService).stop()).not.toThrow();
  });
});
