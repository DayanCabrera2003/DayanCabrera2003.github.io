import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MotionService } from '../motion.service';
import { CrowService } from './crow.service';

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
});
