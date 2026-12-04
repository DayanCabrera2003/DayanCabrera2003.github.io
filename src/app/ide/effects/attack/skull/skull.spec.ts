import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../../core/i18n/i18n.service';
import { EffectsService } from '../../effects.service';
import { MotionService } from '../../motion.service';
import { SoundService } from '../../sound/sound.service';
import { SkullComponent } from './skull';

describe('SkullComponent', () => {
  async function render(payload: string, reduced = true) {
    TestBed.inject(MotionService).reduced.set(reduced);
    TestBed.inject(I18nService).setLang('es');
    spyOn(TestBed.inject(SoundService), 'play');
    const fixture = TestBed.createComponent(SkullComponent);
    fixture.componentRef.setInput('show', { id: 0, kind: 'xss', payload, seed: 0 });
    fixture.autoDetectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('abre un diálogo modal con el tipo de ataque y el registro completo con movimiento reducido', async () => {
    const fixture = await render('<script>alert(1)</script>');
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    expect(dialog.open).toBeTrue();
    expect(dialog.getAttribute('aria-label')).toBe('Intento de ataque detectado');
    expect(fixture.nativeElement.querySelector('.skull__alert').textContent).toContain('XSS DETECTADO');
    expect(fixture.nativeElement.querySelector('.skull__log').textContent).toContain('innerHTML en este sitio');
    expect(fixture.nativeElement.querySelectorAll('.skull__outro').length).toBe(2);
    expect(TestBed.inject(SoundService).play).toHaveBeenCalledWith('laugh');
    fixture.destroy();
  });

  it('el payload se pinta como texto: no crea ningún elemento', async () => {
    const fixture = await render('<img src=x onerror=alert(1)>');
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.skull__log').textContent).toContain('"<img src=x onerror=alert(1)>"');
    fixture.destroy();
  });

  it('se cierra con un clic o con Esc a través del servicio de efectos', async () => {
    const fixture = await render('x');
    const close = spyOn(TestBed.inject(EffectsService), 'closeAttack');
    fixture.nativeElement.querySelector('.skull__close').click();
    expect(close).toHaveBeenCalledTimes(1);
    fixture.nativeElement.querySelector('dialog').dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(close).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });

  it('el arte es decoración y el resumen para lectores de pantalla lleva todo el texto', async () => {
    const fixture = await render('<script>');
    expect(fixture.nativeElement.querySelector('.skull__art').getAttribute('aria-hidden')).toBe('true');
    expect(fixture.nativeElement.querySelector('#skull-summary').textContent).toContain('analizando payload: "<script>"');
    fixture.destroy();
  });
});
