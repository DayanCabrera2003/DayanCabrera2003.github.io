import { NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MotionService } from '../motion.service';
import { AutotypeService, TYPED_KEY } from './autotype.service';

describe('AutotypeService', () => {
  let typing: AutotypeService;
  let motion: MotionService;

  beforeEach(() => {
    sessionStorage.removeItem(TYPED_KEY);
    typing = TestBed.inject(AutotypeService);
    motion = TestBed.inject(MotionService);
    motion.reduced.set(false);
  });

  afterEach(() => typing.finish());

  it('empieza con todo oculto menos el principio y solo para el archivo que teclea', () => {
    typing.type('dayan.ts', [10, 10], 5000);
    expect(typing.revealFor('dayan.ts')).toEqual({ line: 0, chars: 0 });
    expect(typing.revealFor('work.ts')).toBeNull();
    expect(typing.active()).toBeTrue();
  });

  it('el bucle de cuadros corre fuera de la zona de Angular', () => {
    // Un requestAnimationFrame dentro de la zona la deja inestable mientras dura el tecleo y la
    // hidratación retrasa la reproducción de los clics hasta que termina (se ejecutarían dos veces).
    let inZone: boolean | undefined;
    spyOn(window, 'requestAnimationFrame').and.callFake(() => {
      inZone = NgZone.isInAngularZone();
      return 1;
    });
    TestBed.inject(NgZone).run(() => typing.type('dayan.ts', [10, 10], 5000));
    expect(inZone).toBeFalse();
  });

  it('cualquier tecla lo salta y muestra el archivo entero', () => {
    typing.type('dayan.ts', [10, 10], 5000);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(typing.revealFor('dayan.ts')).toBeNull();
    expect(typing.active()).toBeFalse();
  });

  it('termina solo al cumplirse la duración', async () => {
    typing.type('dayan.ts', [10, 10], 30);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(typing.active()).toBeFalse();
  });

  it('con movimiento reducido no oculta nada', () => {
    motion.reduced.set(true);
    typing.type('dayan.ts', [10, 10], 5000);
    expect(typing.revealFor('dayan.ts')).toBeNull();
  });

  it('la primera visita de la sesión se reclama una sola vez', () => {
    expect(typing.claimFirstVisit()).toBeTrue();
    expect(typing.claimFirstVisit()).toBeFalse();
    expect(sessionStorage.getItem(TYPED_KEY)).toBe('1');
  });
});
