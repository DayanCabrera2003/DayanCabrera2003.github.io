import { CONTENT_ES } from '../../core/content/content.es';
import { contactFile } from './contact-file';

describe('contactFile', () => {
  const file = contactFile(CONTENT_ES);
  const tokens = file.lines.flat();

  it('es JSON válido', () => {
    const json = file.lines.map((l) => l.map((t) => t.text).join('')).join('\n');
    const parsed = JSON.parse(json);
    expect(parsed.email).toBe('dayancorvo@gmail.com');
    expect(Object.keys(parsed.links).length).toBe(CONTENT_ES.contact.links.length);
  });

  it('enlaza el correo y cada enlace del contenido, y nada más', () => {
    const hrefs = tokens.filter((t) => t.href).map((t) => t.href);
    expect(hrefs).toEqual(['mailto:dayancorvo@gmail.com', ...CONTENT_ES.contact.links.map((l) => l.href)]);
  });
});
