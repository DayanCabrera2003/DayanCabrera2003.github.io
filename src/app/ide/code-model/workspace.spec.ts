import { CONTENT_EN } from '../../core/content/content.en';
import { CONTENT_ES } from '../../core/content/content.es';
import { buildWorkspace } from './workspace';

describe('buildWorkspace', () => {
  for (const content of [CONTENT_EN, CONTENT_ES]) {
    const ws = buildWorkspace(content);

    it(`arma los cinco archivos en orden (${content.seo.ogLocale})`, () => {
      expect(ws.files.map((f) => f.id)).toEqual([
        'dayan.ts', 'work.ts', 'experience.ts', 'principles.md', 'contact.json',
      ]);
    });

    it(`resuelve cada referencia a un símbolo con archivo, línea y resumen (${content.seo.ogLocale})`, () => {
      const refs = ws.files.flatMap((f) => f.lines.flat()).filter((t) => t.ref);
      expect(refs.length).toBeGreaterThan(0);
      for (const t of refs) {
        const s = ws.symbols[t.ref!];
        expect(s).withContext(t.ref!).toBeDefined();
        const target = ws.files.find((f) => f.id === s.file)!;
        expect(target.lines[s.line].map((x) => x.text).join('')).toContain(`export const ${t.ref}`);
        expect(s.summary.length).toBeGreaterThan(20);
      }
    });
  }
});
