import { TestBed } from '@angular/core/testing';
import { EditorStateService } from './editor-state.service';

describe('EditorStateService', () => {
  let state: EditorStateService;
  beforeEach(() => (state = TestBed.inject(EditorStateService)));

  it('empieza en dayan.ts', () => {
    expect(state.active()).toBe('dayan.ts');
  });

  it('ir a una definición abre el archivo, marca la línea y mueve el cursor', () => {
    state.goTo('work.ts', 12);
    expect(state.active()).toBe('work.ts');
    expect(state.flash()).toEqual(jasmine.objectContaining({ file: 'work.ts', line: 12 }));
    expect(state.cursor()).toEqual({ line: 13, col: 1 });
  });

  it('repetir la misma definición genera un resaltado nuevo', () => {
    state.goTo('work.ts', 3);
    const first = state.flash()!.seq;
    state.goTo('work.ts', 3);
    expect(state.flash()!.seq).toBeGreaterThan(first);
  });
});
