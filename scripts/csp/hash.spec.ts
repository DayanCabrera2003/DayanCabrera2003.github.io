import { describe, expect, it } from 'vitest';
import { cspHash } from './hash';

describe('cspHash', () => {
  it('devuelve la fuente sha256 en base64 entre comillas simples', () => {
    expect(cspHash('alert(1)')).toBe("'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='");
  });

  it('distingue espacios: el navegador hashea el contenido exacto', () => {
    expect(cspHash('alert(1)')).not.toBe(cspHash(' alert(1)'));
  });

  it('normaliza los saltos de línea CRLF y CR a LF antes de hashear', () => {
    expect(cspHash('a\r\nb')).toBe(cspHash('a\nb'));
    expect(cspHash('a\rb')).toBe(cspHash('a\nb'));
  });
});
