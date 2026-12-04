import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MotionService } from '../motion.service';
import { GlitchDirective } from './glitch.directive';
import { GlitchService } from './glitch.service';

@Component({
  standalone: true,
  imports: [GlitchDirective],
  template: '<div appGlitch>código</div>',
})
class HostComponent {}

describe('GlitchDirective', () => {
  it('pone la clase glitch con cada pedido nuevo, no con los anteriores a nacer', async () => {
    TestBed.inject(MotionService).reduced.set(false);
    const glitch = TestBed.inject(GlitchService);
    glitch.trigger();
    const fixture = TestBed.createComponent(HostComponent);
    // Detección automática: los efectos de render (afterNextRender, afterRenderEffect) corren en cada tick.
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(el.classList.contains('glitch')).toBeFalse();
    glitch.trigger();
    await fixture.whenStable();
    expect(el.classList.contains('glitch')).toBeTrue();
  });
});
