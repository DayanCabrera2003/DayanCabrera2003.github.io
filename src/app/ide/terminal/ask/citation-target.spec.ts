import { cvContext } from '../../../core/ask/cv-context';
import { CONTENT_EN } from '../../../core/content/content.en';
import { CONTENT_ES } from '../../../core/content/content.es';
import { buildWorkspace } from '../../code-model/workspace';
import { citationTarget } from './citation-target';

describe('citationTarget', () => {
  it('cada fragmento del CV, en los dos idiomas, lleva a una línea que existe', () => {
    for (const content of [CONTENT_ES, CONTENT_EN]) {
      const { files } = buildWorkspace(content);
      for (const f of cvContext(content)) {
        const target = citationTarget(f.id, content);
        expect(target).withContext(f.id).not.toBeNull();
        const file = files.find((x) => x.id === target!.file)!;
        expect(target!.line).withContext(f.id).toBeLessThan(file.lines.length);
      }
    }
  });

  it('un caso de trabajo lleva a su definición, como ir a definición', () => {
    const { symbols } = buildWorkspace(CONTENT_ES);
    expect(citationTarget('work.immuna', CONTENT_ES)).toEqual({ file: 'work.ts', line: symbols['IMMUNA'].line });
  });

  it('una experiencia lleva a su fila', () => {
    const target = citationTarget('experience.evercreate', CONTENT_EN)!;
    const line = buildWorkspace(CONTENT_EN).files.find((f) => f.id === target.file)!.lines[target.line];
    expect(line.map((t) => t.text).join('')).toContain("'Evercreate'");
  });

  it('un id desconocido no lleva a ningún lado', () => {
    expect(citationTarget('work.google', CONTENT_ES)).toBeNull();
    expect(citationTarget('nada', CONTENT_ES)).toBeNull();
  });
});
