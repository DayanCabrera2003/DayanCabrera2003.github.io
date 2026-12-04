import { CONTENT_ES } from '../../core/content/content.es';
import { principlesFile } from './principles-file';

describe('principlesFile', () => {
  it('escribe el título como encabezado y los principios numerados', () => {
    const file = principlesFile(CONTENT_ES);
    const lines = file.lines.map((l) => l.map((t) => t.text).join(''));
    expect(lines[0]).toBe(`# ${CONTENT_ES.principles.title}`);
    expect(lines[2]).toBe(`1. ${CONTENT_ES.principles.items[0]}`);
    expect(file.language).toBe('Markdown');
  });
});
