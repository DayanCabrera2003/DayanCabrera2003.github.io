import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MotionService } from '../../motion.service';
import { FlashlightComponent } from './flashlight';

@Component({
  standalone: true,
  imports: [FlashlightComponent],
  template: '<div class="area"><app-flashlight /></div>',
  styles: ['.area { position: relative; display: grid; width: 300px; height: 200px; }'],
})
class HostComponent {}

describe('FlashlightComponent', () => {
  const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

  async function setup(reduced: boolean) {
    TestBed.inject(MotionService).reduced.set(reduced);
    const fixture = TestBed.createComponent(HostComponent);
    // Detección automática: los efectos de render (afterNextRender, afterRenderEffect) corren en cada tick.
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const area = el.querySelector<HTMLElement>('.area')!;
    const host = el.querySelector<HTMLElement>('app-flashlight')!;
    const field = el.querySelector<HTMLElement>('.flashlight__field')!;
    return { area, host, field, fixture };
  }

  it('es decoración: oculta para lectores de pantalla y vacía hasta que llega el puntero', async () => {
    const { field } = await setup(false);
    expect(field.getAttribute('aria-hidden')).toBe('true');
    expect(field.textContent).toBe('');
  });

  it('con puntero fino sigue al mouse y llena el campo', async () => {
    const { area, host, field, fixture } = await setup(false);
    area.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 30, bubbles: true }));
    if (!fine()) {
      // Sin puntero fino (algunos navegadores sin pantalla) la linterna no arranca.
      expect(field.textContent).toBe('');
      return;
    }
    expect(field.textContent!.length).toBeGreaterThan(0);
    expect(host.style.getPropertyValue('--mx')).toMatch(/px$/);
    area.dispatchEvent(new PointerEvent('pointerleave'));
    expect(host.style.getPropertyValue('--mx')).toBe('');
    fixture.destroy();
  });

  it('con movimiento reducido no hace nada', async () => {
    const { area, field } = await setup(true);
    area.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 30, bubbles: true }));
    expect(field.textContent).toBe('');
  });
});
