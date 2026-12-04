import { TestBed } from '@angular/core/testing';
import { MotionService } from './motion.service';

describe('MotionService', () => {
  it('refleja la preferencia del navegador', () => {
    const expected = matchMedia('(prefers-reduced-motion: reduce)').matches;
    expect(TestBed.inject(MotionService).reduced()).toBe(expected);
  });
});
