import { SiteContent } from '../../core/content/content.types';
import { contactFile } from './contact-file';
import { dayanFile } from './dayan-file';
import { experienceFile } from './experience-file';
import { principlesFile } from './principles-file';
import { CodeFile, FileId } from './tokens';
import { workFile } from './work-file';

/** Lo que muestra la tarjeta de un símbolo y adónde lleva su clic. */
export interface SymbolInfo {
  file: FileId;
  line: number;
  signature: string;
  summary: string;
}

export interface Workspace {
  files: CodeFile[];
  symbols: Record<string, SymbolInfo>;
}

/**
 * Arma los archivos del editor para un idioma y el índice de símbolos que usan el hover y el
 * ir a definición. Recibe el contenido; devuelve archivos e índice.
 *
 * Los símbolos clicables son los casos de trabajo: son los únicos con un resumen propio, y el
 * índice se arma desde work.ts para que la línea siempre sea la que ese archivo registró.
 */
export function buildWorkspace(c: SiteContent): Workspace {
  const work = workFile(c);
  const files = [dayanFile(c), work, experienceFile(c), principlesFile(c), contactFile(c)];
  const symbols: Record<string, SymbolInfo> = {};
  for (const k of c.work.cases) {
    symbols[k.symbol] = {
      file: work.id,
      line: work.defines[k.symbol],
      signature: `const ${k.symbol}: CaseStudy`,
      summary: k.summary,
    };
  }
  return { files, symbols };
}
