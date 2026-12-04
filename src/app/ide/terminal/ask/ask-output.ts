import { AskFailureKind, AskResponse } from '../../../core/ask/ask-contract';
import { SiteContent } from '../../../core/content/content.types';
import { Seg, TermLineInput, Tone, fill, line, say, seg } from '../term-line';
import { citationTarget } from './citation-target';

type AskText = SiteContent['terminal']['ask'];

/**
 * Línea de una etapa: el nombre del cuervo (con el mito en el hover), la flecha y el texto.
 * Recibe el nombre, el hover, el texto y su tono; devuelve la línea.
 */
export function stage(name: string, hint: string, text: string, tone: Tone = 'dim'): TermLineInput {
  return line(seg(name, 'red', { hint }), seg(' › ', 'dim'), seg(text, tone));
}

/** Lo que se imprime para cada motivo sin respuesta, después de "huginn › redactando…". */
function failureLines(kind: AskFailureKind, t: AskText): TermLineInput[] {
  switch (kind) {
    case 'injection':
      return [stage(t.muninn, t.muninnHint, t.rejectedInjection, 'red'), say(t.injection, 'white')];
    case 'sin-respuesta':
      return [stage(t.muninn, t.muninnHint, t.rejectedCitation, 'red'), say(t.notInCv, 'white')];
    case 'limite':
      return [say(t.limit, 'white')];
    case 'espera':
      return [say(t.wait, 'dim')];
    case 'cerrado':
      return [say(t.closed, 'white')];
    case 'mantenimiento':
      return [say(t.maintenance, 'dim')];
    case 'error':
      return [say(t.asleep, 'white')];
    case 'bot':
      return [say(t.bot, 'white')];
  }
}

/**
 * Convierte el resultado de /api/ask en líneas de la terminal. Recibe el resultado (null si no
 * hubo conexión) y el contenido del idioma; devuelve las líneas.
 *
 * La respuesta del modelo va como texto plano en un segmento: nunca se interpreta como HTML ni
 * se vuelve enlace. Lo único clicable son las citas, que llevan a líneas del propio editor.
 */
export function askOutput(result: AskResponse | null, content: SiteContent): TermLineInput[] {
  const t = content.terminal.ask;
  if (!result) return [say(t.network, 'dim')];
  if (result.tipo !== 'respuesta') return failureLines(result.tipo, t);

  const sources: Seg[] = [seg(t.sources, 'dim')];
  for (const id of result.citas) {
    const target = citationTarget(id, content);
    sources.push(seg(' '), seg(`[${id}]`, 'plain', target ? { goto: target } : {}));
  }
  return [
    stage(t.muninn, t.muninnHint, fill(t.verified, { n: result.citas.length }), 'ok'),
    say(result.respuesta, 'white'),
    line(...sources),
    say(fill(t.remaining, { n: result.restantes }), 'dim'),
  ];
}
