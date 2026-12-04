import { TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';
import { COFFEE_SEQUENCE, COFFEE_START } from '../../live/coffee';
import { GHOST_ERASE_MS, GHOST_EVERY_MS, GHOST_LEAVE_MS, GHOST_WRITE_MS, GhostCursorService } from './ghost-cursor.service';

describe('GhostCursorService', () => {
  let ghost: GhostCursorService;

  beforeEach(() => (ghost = TestBed.inject(GhostCursorService)));

  it('empieza con el valor del prerender', () => {
    expect(ghost.coffee()).toBe(COFFEE_START);
  });

  it('una edición aparece, borra, escribe el siguiente valor y se va', fakeAsync(() => {
    ghost.edit();
    expect(ghost.present()).toBeTrue();
    tick(GHOST_ERASE_MS);
    expect(ghost.erased()).toBeTrue();
    tick(GHOST_WRITE_MS - GHOST_ERASE_MS);
    expect(ghost.erased()).toBeFalse();
    expect(ghost.coffee()).toBe(COFFEE_SEQUENCE[0]);
    tick(GHOST_LEAVE_MS - GHOST_WRITE_MS);
    expect(ghost.present()).toBeFalse();
  }));

  it('no empieza otra edición mientras hay una en curso', fakeAsync(() => {
    ghost.edit();
    ghost.edit();
    tick(GHOST_LEAVE_MS);
    expect(ghost.coffee()).toBe(COFFEE_SEQUENCE[0]);
  }));

  it('vuelve cada cierto tiempo solo si se cumple la condición', fakeAsync(() => {
    let allowed = false;
    ghost.start(() => allowed);
    tick(GHOST_EVERY_MS);
    expect(ghost.present()).toBeFalse();
    allowed = true;
    tick(GHOST_EVERY_MS);
    expect(ghost.present()).toBeTrue();
    ghost.stop();
    expect(ghost.present()).toBeFalse();
    discardPeriodicTasks();
  }));
});
