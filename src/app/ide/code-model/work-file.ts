import { SiteContent } from '../../core/content/content.types';
import {
  CodeFile,
  CodeLine,
  accent,
  comment,
  docBlock,
  field,
  joinTokens,
  kw,
  name,
  num,
  punct,
  singleQuote,
  str,
} from './tokens';

/**
 * Genera work.ts: un objeto por caso, con el relato completo como comentario de documentación
 * encima, y al final los trabajos menores. Recibe el contenido de un idioma; devuelve el archivo.
 *
 * Los párrafos van completos y no resumidos: este archivo reemplaza a la sección de trabajo
 * del diseño anterior y tiene que poder leerse entero sin la terminal.
 */
export function workFile(c: SiteContent): CodeFile {
  const lines: CodeLine[] = [];
  const defines: Record<string, number> = {};

  for (const k of c.work.cases) {
    lines.push(...docBlock([k.title, ...k.paragraphs]));
    defines[k.symbol] = lines.length;
    lines.push(
      [kw('export const'), name(` ${k.symbol}`), punct(': '), name('CaseStudy'), punct(' = {')],
      field('where', [str(k.meta)]),
      field('proof', [accent(singleQuote(k.fact))], k.factLabel),
      field('stack', [punct('['), ...joinTokens(k.stack.split(' · ').map(str), punct(', ')), punct(']')]),
      [punct('};')],
      [],
    );
  }

  lines.push([comment(`// ${c.work.alsoTitle}`)], [kw('export const'), name(' also'), punct(' = [')]);
  for (const m of c.work.also) {
    lines.push([punct('  { title: '), str(m.title), punct(', year: '), num(m.year), punct(' },'), comment(`  // ${m.text}`)]);
  }
  lines.push([punct('];')]);

  return { id: 'work.ts', language: 'TypeScript', lines, defines };
}
