import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MotionService } from '../motion.service';
import { CrowService, flockFor } from './crow.service';

describe('CrowService', () => {
  let crow: CrowService;
  let motion: MotionService;

  beforeEach(() => {
    crow = TestBed.inject(CrowService);
    motion = TestBed.inject(MotionService);
  });

  it('gira la cabeza hacia la terminal al escribir y vuelve después', fakeAsync(() => {
    motion.reduced.set(false);
    crow.look();
    expect(crow.pose()).toBe('look');
    tick(1500);
    expect(crow.pose()).toBe('rest');
  }));

  it('parpadea de vez en cuando', fakeAsync(() => {
    motion.reduced.set(false);
    crow.start(() => 0);
    tick(6000);
    expect(crow.blinking()).toBeTrue();
    tick(200);
    expect(crow.blinking()).toBeFalse();
    crow.stop();
  }));

  it('con movimiento reducido queda fijo', fakeAsync(() => {
    motion.reduced.set(true);
    crow.start(() => 0);
    crow.look();
    tick(6000);
    expect(crow.pose()).toBe('rest');
    expect(crow.blinking()).toBeFalse();
    crow.stop();
  }));

  it('los cuervos acuden en grupo: 1, 3 y 5', () => {
    expect([1, 2, 3, 7].map(flockFor)).toEqual([1, 3, 5, 5]);
  });

  it('ante un ataque el ojo se pone rojo y llegan más cuervos; al cerrar, el ojo se calma', () => {
    motion.reduced.set(false);
    crow.raise(2);
    expect(crow.alarm()).toBeTrue();
    expect(crow.flock()).toBe(3);
    crow.calm();
    expect(crow.alarm()).toBeFalse();
    expect(crow.flock()).toBe(3);
  });

  it('con movimiento reducido solo cambia el color del ojo', () => {
    motion.reduced.set(true);
    crow.raise(3);
    expect(crow.alarm()).toBeTrue();
    expect(crow.flock()).toBe(1);
  });
});
