import { CONTENT_EN } from '../../core/content/content.en';
import { experienceFile } from './experience-file';

describe('experienceFile', () => {
  it('lista cada puesto como objeto y cierra con los idiomas', () => {
    const file = experienceFile(CONTENT_EN);
    const all = file.lines.map((l) => l.map((t) => t.text).join('')).join('\n');
    for (const r of CONTENT_EN.experience.rows) {
      expect(all).toContain(`{ period: '${r.period}', place: '${r.place}', role: '${r.role}' },`);
    }
    expect(all).toContain(`export const languages = '${CONTENT_EN.experience.languages}';`);
    expect(file.language).toBe('TypeScript');
  });
});
