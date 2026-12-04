import { SiteContent } from '../../core/content/content.types';
import { CodeFile, CodeLine, comment, kw, name, punct, str } from './tokens';

/**
 * Genera experience.ts: la trayectoria como lista de objetos, de lo más reciente a lo más antiguo,
 * y los idiomas al final. Recibe el contenido de un idioma; devuelve el archivo.
 */
export function experienceFile(c: SiteContent): CodeFile {
  const { experience } = c;
  const lines: CodeLine[] = [[comment(`// ${experience.title}`)], [kw('export const'), name(' experience'), punct(' = [')]];
  for (const r of experience.rows) {
    lines.push([
      punct('  { period: '), str(r.period),
      punct(', place: '), str(r.place),
      punct(', role: '), str(r.role),
      punct(' },'),
    ]);
  }
  lines.push([punct('];')], [], [comment(`// ${experience.languagesTitle}`)]);
  lines.push([kw('export const'), name(' languages'), punct(' = '), str(experience.languages), punct(';')]);
  return { id: 'experience.ts', language: 'TypeScript', lines, defines: { experience: 1 } };
}
