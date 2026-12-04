import { describe, expect, it } from 'vitest';
import { injectCspMeta } from './inject';

const POLICY = "default-src 'self'";
const META = `<meta http-equiv="Content-Security-Policy" content="${POLICY}">`;

describe('injectCspMeta', () => {
  it('inserta la meta justo después del charset, antes de cualquier script o estilo', () => {
    const html =
      '<html><head><meta charset="utf-8"><style>a{}</style><script>x()</script></head></html>';
    const out = injectCspMeta(html, POLICY);
    expect(out).toContain(`<meta charset="utf-8">${META}`);
    expect(out.indexOf(META)).toBeLessThan(out.indexOf('<style>'));
    expect(out.indexOf(META)).toBeLessThan(out.indexOf('<script>'));
  });

  it('sin charset, la inserta como primer hijo de head', () => {
    expect(injectCspMeta('<head lang="en"><title>t</title></head>', POLICY)).toBe(
      `<head lang="en">${META}<title>t</title></head>`,
    );
  });

  it('reemplaza una meta CSP previa en vez de duplicarla', () => {
    const once = injectCspMeta('<head><meta charset="utf-8"></head>', "default-src 'none'");
    const twice = injectCspMeta(once, POLICY);
    expect(twice.match(/Content-Security-Policy/g)).toHaveLength(1);
    expect(twice).toContain(META);
  });

  it('falla si el documento no tiene head', () => {
    expect(() => injectCspMeta('<p>sin head</p>', POLICY)).toThrow(/head/);
  });
});
