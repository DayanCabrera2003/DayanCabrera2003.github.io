import { SiteContent } from '../../core/content/content.types';
import { COFFEE_START } from '../live/coffee';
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
  ref,
  str,
} from './tokens';

/**
 * Genera dayan.ts: el perfil declarado como un objeto. Recibe el contenido de un idioma;
 * devuelve el archivo con sus líneas de tokens.
 *
 * El orden de las primeras líneas es parte del diseño: la frase de Séneca en la línea 1 y la
 * seguridad en la línea 2, antes de cualquier import, porque el comentario dice justamente eso.
 */
export function dayanFile(c: SiteContent): CodeFile {
  const { ide, intro, work } = c;
  const [now, ...before] = work.cases;
  const symbols = work.cases.map((k) => ref(k.symbol));

  const lines: CodeLine[] = [
    [{ ...comment(`// ${ide.motto.latin}. — ${ide.motto.author}`), note: ide.motto.translation }],
    [comment(`// ${ide.securityComment}`)],
    [kw('import'), punct(' { '), ...joinTokens(symbols, punct(', ')), punct(' } '), kw('from'), punct(' '), str('./work'), punct(';')],
    [],
    ...docBlock([intro.headline, intro.lede, intro.availability]),
  ];

  const definedAt = lines.length;
  lines.push(
    [kw('export const'), name(' dayan'), punct(' = {')],
    field('name', [str('Dayan Cabrera Corvo')]),
    field('role', [str(ide.profile.role)]),
    field('location', [str(ide.profile.location)]),
    // El prerender lleva valores neutros; el navegador los reemplaza después de hidratar para
    // que el HTML del servidor y el del navegador coincidan.
    field('local_time', [{ kind: 'string', text: "'--:--:--'", live: 'localTime' }], ide.profile.liveComment),
    field('status', [{ ...accent(`'${ide.status.online}'`), live: 'status' }]),
    field('now', [ref(now.symbol)], ide.profile.nowComment),
    field('before', [punct('['), ...joinTokens(before.map((k) => ref(k.symbol)), punct(', ')), punct(']')]),
    field('cares', [punct('['), ...joinTokens(ide.profile.cares.map(str), punct(', ')), punct(']')]),
    // El cursor fantasma edita este valor en el navegador y el linter lo vigila.
    field('coffee_today', [{ ...num(String(COFFEE_START)), live: 'coffee' }]),
    field('open_to', [str(ide.profile.openTo)]),
    // Valor neutro hasta que llega /api/live; si falla, el editor muestra null.
    field('last_push', [{ kind: 'string', text: "'…'", live: 'push' }], ide.profile.pushComment),
    [punct('} '), kw('as const'), punct(';')],
  );

  return { id: 'dayan.ts', language: 'TypeScript', lines, defines: { dayan: definedAt } };
}
