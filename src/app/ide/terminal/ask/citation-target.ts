import { SiteContent } from '../../../core/content/content.types';
import { FileId, singleQuote } from '../../code-model/tokens';
import { buildWorkspace } from '../../code-model/workspace';

export interface CitationTarget {
  file: FileId;
  line: number;
}

/**
 * Línea del editor donde vive un fragmento citado por ./ask. Recibe el id de cv-context y el
 * contenido del idioma; devuelve archivo y línea (base 0), o null si el id no se reconoce.
 *
 * Se busca en los archivos ya generados en vez de guardar líneas en cv-context: así el CV del
 * servidor no depende del editor, y si cambia la forma de un archivo la cita sigue llegando a
 * su sitio. Los casos de trabajo usan el índice de símbolos, igual que ir a definición.
 */
export function citationTarget(id: string, content: SiteContent): CitationTarget | null {
  const { files, symbols } = buildWorkspace(content);
  const find = (file: FileId, needle: string): CitationTarget | null => {
    const lines = files.find((f) => f.id === file)?.lines ?? [];
    const line = lines.findIndex((l) => l.map((t) => t.text).join('').includes(needle));
    return line < 0 ? null : { file, line };
  };
  const dot = id.indexOf('.');
  const kind = dot < 0 ? id : id.slice(0, dot);
  const key = dot < 0 ? '' : id.slice(dot + 1);

  switch (kind) {
    case 'profile':
      return { file: 'dayan.ts', line: files[0].defines['dayan'] };
    case 'work': {
      const k = content.work.cases.find((c) => c.id === key);
      return k ? { file: symbols[k.symbol].file, line: symbols[k.symbol].line } : null;
    }
    case 'also': {
      const m = content.work.also.find((a) => a.id === key);
      return m ? find('work.ts', singleQuote(m.title)) : null;
    }
    case 'experience': {
      const r = content.experience.rows.find((x) => x.id === key);
      return r ? find('experience.ts', singleQuote(r.place)) : null;
    }
    case 'languages':
      return find('experience.ts', 'export const languages');
    case 'principles': {
      const item = content.principles.items[Number(key) - 1];
      return item ? find('principles.md', item) : null;
    }
    case 'contact':
      return { file: 'contact.json', line: 1 };
    default:
      return null;
  }
}
