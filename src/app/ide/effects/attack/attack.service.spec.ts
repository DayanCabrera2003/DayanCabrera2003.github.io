import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CROW_KEY, CrowMemoryService } from '../../terminal/crow-memory.service';
import { CrowService } from '../crow/crow.service';
import { MotionService } from '../motion.service';
import { SoundService } from '../sound/sound.service';
import { ALARM_MS, AttackService, SHAKE_MS } from './attack.service';

describe('AttackService', () => {
  let attack: AttackService;
  let crow: CrowService;
  let motion: MotionService;
  let sound: SoundService;

  beforeEach(() => {
    localStorage.removeItem(CROW_KEY);
    attack = TestBed.inject(AttackService);
    crow = TestBed.inject(CrowService);
    motion = TestBed.inject(MotionService);
    sound = TestBed.inject(SoundService);
    spyOn(sound, 'play');
    spyOn(sound, 'stop');
  });

  afterEach(() => localStorage.removeItem(CROW_KEY));

  it('enciende el ojo, espera un momento y muestra la calavera con temblor y sonido', fakeAsync(() => {
    motion.reduced.set(false);
    void attack.react({ kind: 'xss', payload: '<script>' }, () => 0.5);
    expect(crow.alarm()).toBeTrue();
    expect(attack.show()).toBeNull();
    tick(ALARM_MS);
    expect(attack.show()).toEqual({ id: 0, kind: 'xss', payload: '<script>', seed: 0.5 });
    expect(attack.shaking()).toBeTrue();
    expect(sound.play).toHaveBeenCalledWith('hack');
    tick(SHAKE_MS);
    expect(attack.shaking()).toBeFalse();
  }));

  it('con movimiento reducido aparece de inmediato y sin temblor', fakeAsync(() => {
    motion.reduced.set(true);
    void attack.react({ kind: 'sqli', payload: "' OR 1=1" });
    tick();
    expect(attack.show()?.kind).toBe('sqli');
    expect(attack.shaking()).toBeFalse();
  }));

  it('cerrar apaga el sonido y calma al cuervo', fakeAsync(() => {
    motion.reduced.set(true);
    void attack.react({ kind: 'xss', payload: 'x' });
    tick();
    attack.close();
    expect(attack.show()).toBeNull();
    expect(sound.stop).toHaveBeenCalled();
    expect(crow.alarm()).toBeFalse();
  }));

  it('los intentos repetidos traen más cuervos y se cuentan en la memoria si hay consentimiento', fakeAsync(() => {
    motion.reduced.set(false);
    TestBed.inject(CrowMemoryService).accept('dayan.ts');
    for (let i = 0; i < 3; i++) {
      void attack.react({ kind: 'xss', payload: 'x' });
      tick(ALARM_MS + SHAKE_MS);
      attack.close();
    }
    expect(crow.flock()).toBe(5);
    expect(JSON.parse(localStorage.getItem(CROW_KEY)!).attempts).toBe(3);
  }));

  it('con una calavera abierta, otro intento solo se cuenta', fakeAsync(() => {
    motion.reduced.set(true);
    void attack.react({ kind: 'xss', payload: 'uno' });
    tick();
    void attack.react({ kind: 'sqli', payload: 'dos' });
    tick();
    expect(attack.show()?.payload).toBe('uno');
  }));
});
