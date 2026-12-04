import { EffectsText } from '../../../core/content/content.types';
import { fill } from '../../terminal/term-line';
import { CodeFile, FileId, LiveKey } from '../../code-model/tokens';

/** Más de esto y el linter se queja. */
export const MAX_COFFEE = 4;

export const RULE_CAFFEINE = 'corvus-lint(no-excessive-caffeine)';
export const RULE_AFTERTHOUGHT = 'corvus-lint(no-afterthought)';

export interface Diagnostic {
  rule: string;
  /** warning cuenta en PROBLEMAS; info es una nota del linter, como la celebración de la seguridad. */
  severity: 'warning' | 'info';
  file: FileId;
  /** Línea en base 0, como en el resto del code-model. */
  line: number;
  message: string;
}

export interface LintInput {
  /** dayan.ts del idioma actual. */
  file: CodeFile;
  coffee: number;
  /** Comentario de seguridad de dayan.ts, para encontrar su línea sin depender del número. */
  securityComment: string;
  text: EffectsText['lint'];
}

/** Línea donde está un valor vivo, o -1 si el archivo no lo tiene. */
export function liveLine(file: CodeFile, key: LiveKey): number {
  return file.lines.findIndex((line) => line.some((token) => token.live === key));
}

/**
 * corvus-lint: el linter con humor del editor. Función pura: recibe el archivo y los valores
 * actuales; devuelve los diagnósticos, primero los que cuentan como problema.
 */
export function corvusLint(input: LintInput): Diagnostic[] {
  const { file, coffee, securityComment, text } = input;
  const out: Diagnostic[] = [];
  const coffeeLine = liveLine(file, 'coffee');
  if (coffeeLine >= 0 && coffee > MAX_COFFEE) {
    out.push({ rule: RULE_CAFFEINE, severity: 'warning', file: file.id, line: coffeeLine, message: fill(text.caffeine, { n: coffee }) });
  }
  const securityLine = file.lines.findIndex((line) => line.some((t) => t.kind === 'comment' && t.text === `// ${securityComment}`));
  if (securityLine >= 0) {
    out.push({ rule: RULE_AFTERTHOUGHT, severity: 'info', file: file.id, line: securityLine, message: text.afterthought });
  }
  return out;
}
