import { TestBed } from '@angular/core/testing';
import { NEST_KEY, NestService } from './nest.service';

describe('NestService', () => {
  beforeEach(() => localStorage.removeItem(NEST_KEY));

  it('guarda cada objeto una sola vez y lo recuerda', () => {
    const nest = TestBed.inject(NestService);
    expect(nest.collect('git-log')).toBeTrue();
    expect(nest.collect('git-log')).toBeFalse();
    expect(nest.found()).toEqual(['git-log']);
    expect(JSON.parse(localStorage.getItem(NEST_KEY)!)).toEqual(['git-log']);
  });

  it('ignora datos guardados que no son una lista de textos', () => {
    localStorage.setItem(NEST_KEY, '{"x":1}');
    expect(TestBed.inject(NestService).found()).toEqual([]);
  });

  it('se vacía', () => {
    const nest = TestBed.inject(NestService);
    nest.collect('nmap');
    nest.clear();
    expect(nest.found()).toEqual([]);
    expect(localStorage.getItem(NEST_KEY)).toBeNull();
  });
});
