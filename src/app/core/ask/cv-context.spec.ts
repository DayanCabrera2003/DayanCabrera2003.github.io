import { CONTENT_EN } from '../content/content.en';
import { CONTENT_ES } from '../content/content.es';
import { cvContext } from './cv-context';

describe('cvContext', () => {
  it('los ids son únicos y los mismos en los dos idiomas', () => {
    const es = cvContext(CONTENT_ES).map((f) => f.id);
    const en = cvContext(CONTENT_EN).map((f) => f.id);
    expect(new Set(es).size).toBe(es.length);
    expect(en).toEqual(es);
  });

  it('tiene un fragmento por caso, trabajo menor, experiencia y principio', () => {
    const ids = cvContext(CONTENT_ES).map((f) => f.id);
    expect(ids).toContain('profile');
    expect(ids).toContain('work.immuna');
    expect(ids).toContain('also.hulk');
    expect(ids).toContain('experience.asai');
    expect(ids).toContain('principles.3');
    expect(ids).toContain('languages');
    expect(ids).toContain('contact');
  });

  it('los fragmentos traen los datos del contenido y ningún enlace', () => {
    const immuna = cvContext(CONTENT_ES).find((f) => f.id === 'work.immuna')!;
    expect(immuna.text).toContain('1.050 ítems, 0 fallos');
    expect(immuna.text).toContain('34 herramientas');
    expect(cvContext(CONTENT_ES).some((f) => /https?:\/\//.test(f.text))).toBeFalse();
  });
});
