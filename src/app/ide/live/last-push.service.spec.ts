import { TestBed } from '@angular/core/testing';
import { LastPushService } from './last-push.service';

describe('LastPushService', () => {
  let service: LastPushService;
  let fetchSpy: jasmine.Spy<typeof fetch>;

  beforeEach(() => {
    service = TestBed.inject(LastPushService);
    fetchSpy = spyOn(window, 'fetch');
    spyOn(console, 'warn');
  });

  it('empieza sin dato y guarda el push cuando llega', async () => {
    expect(service.value()).toBeUndefined();
    fetchSpy.and.resolveTo(Response.json({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' }));
    await service.load();
    expect(service.value()).toEqual({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' });
    expect(fetchSpy.calls.mostRecent().args[0]).toBe('/api/live');
  });

  it('pide una sola vez', async () => {
    fetchSpy.and.resolveTo(Response.json({ repo: 'portfolio', fecha: '2026-12-04T10:00:00Z' }));
    await service.load();
    await service.load();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('si falla o trae otra cosa, null', async () => {
    fetchSpy.and.resolveTo(new Response('{}', { status: 502 }));
    await service.load();
    expect(service.value()).toBeNull();
  });
});
