import { describe, expect, it } from 'vitest';
import { clientIp, ipGroup } from './client-ip';
import { asuncionDay } from './day';

describe('IP del visitante', () => {
  it('usa la cabecera que fija Vercel y toma la primera IP de la lista', () => {
    const request = new Request('https://x/api/ask', {
      headers: { 'x-vercel-forwarded-for': '203.0.113.7', 'x-forwarded-for': '198.51.100.1, 10.0.0.1' },
    });
    expect(clientIp(request)).toBe('203.0.113.7');
    expect(clientIp(new Request('https://x', { headers: { 'x-forwarded-for': '198.51.100.1, 10.0.0.1' } }))).toBe('198.51.100.1');
    expect(clientIp(new Request('https://x'))).toBe('desconocida');
  });

  it('deja la IPv4 como está y agrupa la IPv6 por /64', () => {
    expect(ipGroup('203.0.113.7')).toBe('203.0.113.7');
    expect(ipGroup('2001:db8:85a3:1:abcd::1')).toBe('2001:0db8:85a3:0001::/64');
    expect(ipGroup('2001:db8:85a3:1:ffff:ffff:ffff:ffff')).toBe('2001:0db8:85a3:0001::/64');
    expect(ipGroup('2001:db8::1')).toBe('2001:0db8:0000:0000::/64');
    expect(ipGroup('::1')).toBe('0000:0000:0000:0000::/64');
    expect(ipGroup('fe80::1%eth0')).toBe('fe80:0000:0000:0000::/64');
    expect(ipGroup('::ffff:203.0.113.7')).toBe('203.0.113.7');
  });
});

describe('asuncionDay', () => {
  it('cambia de día a medianoche de Asunción (UTC−3), no a medianoche UTC', () => {
    expect(asuncionDay(new Date('2026-12-04T02:59:00Z'))).toBe('2026-12-03');
    expect(asuncionDay(new Date('2026-12-04T03:00:00Z'))).toBe('2026-12-04');
  });
});
