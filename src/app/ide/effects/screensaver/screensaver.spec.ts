import { TestBed } from '@angular/core/testing';
import { ScreensaverComponent } from './screensaver';

describe('ScreensaverComponent', () => {
  it('cubre la pantalla con caracteres y la cara, oculto para lectores de pantalla', async () => {
    const fixture = TestBed.createComponent(ScreensaverComponent);
    // Detección automática: los efectos de render (afterNextRender, afterRenderEffect) corren en cada tick.
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.saver')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.saver__noise')?.textContent?.length).toBeGreaterThan(0);
    expect(el.querySelector('.saver__face .face')).not.toBeNull();
    fixture.destroy();
  });
});
