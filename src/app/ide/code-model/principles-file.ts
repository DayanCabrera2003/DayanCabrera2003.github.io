import { SiteContent } from '../../core/content/content.types';
import { CodeFile, CodeLine, accent, kw, punct } from './tokens';

/**
 * Genera principles.md: cómo trabaja Dayan, en Markdown porque es prosa y no datos.
 * Recibe el contenido de un idioma; devuelve el archivo.
 */
export function principlesFile(c: SiteContent): CodeFile {
  const { principles } = c;
  const lines: CodeLine[] = [[kw(`# ${principles.title}`)], []];
  principles.items.forEach((item, i) => {
    if (i > 0) lines.push([]);
    lines.push([accent(`${i + 1}.`), punct(` ${item}`)]);
  });
  return { id: 'principles.md', language: 'Markdown', lines, defines: {} };
}
