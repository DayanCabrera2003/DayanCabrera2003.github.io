import { describe, expect, it } from 'vitest';
import { buildPolicy } from './csp-policy';

const directive = (policy: string, name: string) =>
  policy.split('; ').find((d) => d.startsWith(`${name} `));

describe('buildPolicy', () => {
  it('autoriza los scripts propios y los hashes recibidos, sin unsafe-inline ni unsafe-eval', () => {
    const policy = buildPolicy(["'sha256-a'", "'sha256-b'"]);
    expect(directive(policy, 'script-src')).toBe("script-src 'self' 'sha256-a' 'sha256-b'");
    expect(policy).not.toContain('unsafe-eval');
    expect(directive(policy, 'script-src')).not.toContain('unsafe-inline');
  });

  it('no repite hashes de scripts idénticos', () => {
    expect(directive(buildPolicy(["'sha256-a'", "'sha256-a'"]), 'script-src')).toBe(
      "script-src 'self' 'sha256-a'",
    );
  });

  it('exige Trusted Types con la política de Angular y la "default" de BotID, sin duplicados', () => {
    const policy = buildPolicy([]);
    expect(directive(policy, 'require-trusted-types-for')).toBe(
      "require-trusted-types-for 'script'",
    );
    expect(directive(policy, 'trusted-types')).toBe('trusted-types angular default');
    expect(policy).not.toContain("'allow-duplicates'");
  });

  it('no abre la puerta a eval ni a scripts de otros dominios', () => {
    const policy = buildPolicy([]);
    expect(policy).not.toContain("'unsafe-eval'");
    expect(directive(policy, 'script-src')).toBe("script-src 'self'");
  });

  it('permite estilos en línea y solo las conexiones propias', () => {
    const policy = buildPolicy([]);
    expect(directive(policy, 'style-src')).toContain("'unsafe-inline'");
    expect(directive(policy, 'connect-src')).toBe("connect-src 'self'");
    expect(directive(policy, 'default-src')).toBe("default-src 'self'");
  });

  it('restringe base-uri y bloquea object-src', () => {
    const policy = buildPolicy([]);
    expect(directive(policy, 'base-uri')).toBe("base-uri 'self'");
    expect(directive(policy, 'object-src')).toBe("object-src 'none'");
  });

  it('sirve fuentes y estilos solo desde el propio dominio', () => {
    const policy = buildPolicy([]);
    expect(directive(policy, 'font-src')).toBe("font-src 'self'");
    expect(directive(policy, 'style-src')).toBe("style-src 'self' 'unsafe-inline'");
    expect(policy).not.toContain('googleapis');
    expect(policy).not.toContain('gstatic');
  });
});
