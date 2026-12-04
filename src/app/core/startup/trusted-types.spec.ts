import { BOTID_SCRIPT_PREFIX, isAllowedScriptUrl } from './trusted-types';

const ORIGIN = 'https://dayancabrera.vercel.app';

describe('isAllowedScriptUrl', () => {
  it('acepta los scripts de BotID del propio dominio, relativos o absolutos', () => {
    expect(isAllowedScriptUrl(`${BOTID_SCRIPT_PREFIX}2d206a39/a-4-a/c.js?i=0&v=3`, ORIGIN)).toBeTrue();
    expect(isAllowedScriptUrl(`${ORIGIN}${BOTID_SCRIPT_PREFIX}x/p.js`, ORIGIN)).toBeTrue();
  });

  it('rechaza cualquier otro script, otro dominio o esquema', () => {
    expect(isAllowedScriptUrl('/main.js', ORIGIN)).toBeFalse();
    expect(isAllowedScriptUrl(`https://evil.example${BOTID_SCRIPT_PREFIX}c.js`, ORIGIN)).toBeFalse();
    expect(isAllowedScriptUrl(`//evil.example${BOTID_SCRIPT_PREFIX}c.js`, ORIGIN)).toBeFalse();
    expect(isAllowedScriptUrl('data:text/javascript,alert(1)', ORIGIN)).toBeFalse();
    expect(isAllowedScriptUrl('javascript:alert(1)', ORIGIN)).toBeFalse();
    expect(isAllowedScriptUrl(`/x${BOTID_SCRIPT_PREFIX}c.js`, ORIGIN)).toBeFalse();
  });
});
