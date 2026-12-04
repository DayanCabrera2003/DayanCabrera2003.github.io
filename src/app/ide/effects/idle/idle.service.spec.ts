import { TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { IDLE_MS, IdleService } from './idle.service';

describe('IdleService', () => {
  let idle: IdleService;

  beforeEach(() => (idle = TestBed.inject(IdleService)));
  afterEach(() => idle.stop());

  it('se duerme tras el tiempo sin interacción y despierta con cualquier tecla', fakeAsync(() => {
    idle.start(() => true);
    tick(IDLE_MS - 1000);
    expect(idle.idle()).toBeFalse();
    tick(2000);
    expect(idle.idle()).toBeTrue();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(idle.idle()).toBeFalse();
    discardPeriodicTasks();
  }));

  it('el movimiento reinicia la cuenta', fakeAsync(() => {
    idle.start(() => true);
    tick(IDLE_MS - 2000);
    document.dispatchEvent(new PointerEvent('pointermove'));
    tick(IDLE_MS - 2000);
    expect(idle.idle()).toBeFalse();
    discardPeriodicTasks();
  }));

  it('no se duerme si la condición no se cumple', fakeAsync(() => {
    idle.start(() => false);
    tick(IDLE_MS * 2);
    expect(idle.idle()).toBeFalse();
    discardPeriodicTasks();
  }));
});
