import { TestBed } from '@angular/core/testing';
import { ASKED_KEY, CROW_KEY, CrowMemoryService } from './crow-memory.service';

describe('CrowMemoryService', () => {
  beforeEach(() => {
    localStorage.removeItem(CROW_KEY);
    sessionStorage.removeItem(ASKED_KEY);
  });

  it('sin consentimiento no guarda nada', () => {
    const crow = TestBed.inject(CrowMemoryService);
    crow.track('work.ts');
    expect(localStorage.getItem(CROW_KEY)).toBeNull();
    expect(crow.previous).toBeNull();
  });

  it('con consentimiento guarda fecha y último archivo', () => {
    const crow = TestBed.inject(CrowMemoryService);
    crow.accept('dayan.ts');
    crow.track('contact.json');
    const saved = JSON.parse(localStorage.getItem(CROW_KEY)!);
    expect(saved.lastFile).toBe('contact.json');
    expect(typeof saved.lastVisit).toBe('string');
    expect(saved.attempts).toBe(0);
  });

  it('pregunta una sola vez por sesión y nunca si ya aceptó', () => {
    const crow = TestBed.inject(CrowMemoryService);
    expect(crow.shouldAsk()).toBeTrue();
    crow.markAsked();
    expect(crow.shouldAsk()).toBeFalse();
  });

  it('lee la visita anterior al arrancar y la olvida', () => {
    localStorage.setItem(CROW_KEY, JSON.stringify({ lastVisit: '2026-12-01T10:00:00Z', lastFile: 'work.ts', attempts: 2 }));
    const crow = TestBed.inject(CrowMemoryService);
    expect(crow.previous).toEqual({ lastVisit: '2026-12-01T10:00:00Z', lastFile: 'work.ts', attempts: 2 });
    crow.forget();
    expect(localStorage.getItem(CROW_KEY)).toBeNull();
    expect(crow.shouldAsk()).toBeFalse();
  });

  it('cuenta los intentos de ataque solo con consentimiento', () => {
    const crow = TestBed.inject(CrowMemoryService);
    crow.recordAttempt();
    expect(localStorage.getItem(CROW_KEY)).toBeNull();
    crow.accept('dayan.ts');
    crow.recordAttempt();
    crow.recordAttempt();
    expect(JSON.parse(localStorage.getItem(CROW_KEY)!).attempts).toBe(2);
  });

  it('suma a los intentos de la visita anterior', () => {
    localStorage.setItem(CROW_KEY, JSON.stringify({ lastVisit: '2026-12-01T10:00:00Z', lastFile: 'work.ts', attempts: 2 }));
    TestBed.inject(CrowMemoryService).recordAttempt();
    expect(JSON.parse(localStorage.getItem(CROW_KEY)!).attempts).toBe(3);
  });
});
