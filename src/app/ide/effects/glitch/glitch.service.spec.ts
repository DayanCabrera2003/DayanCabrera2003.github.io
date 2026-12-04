import { TestBed } from '@angular/core/testing';
import { MotionService } from '../motion.service';
import { GlitchService } from './glitch.service';

describe('GlitchService', () => {
  it('cuenta cada glitch pedido', () => {
    TestBed.inject(MotionService).reduced.set(false);
    const glitch = TestBed.inject(GlitchService);
    expect(glitch.trigger()).toBeTrue();
    expect(glitch.trigger()).toBeTrue();
    expect(glitch.seq()).toBe(2);
  });

  it('con movimiento reducido no hace nada', () => {
    TestBed.inject(MotionService).reduced.set(true);
    const glitch = TestBed.inject(GlitchService);
    expect(glitch.trigger()).toBeFalse();
    expect(glitch.seq()).toBe(0);
  });
});
