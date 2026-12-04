/**
 * Clase visual de cada fragmento de código. No hay colores de sintaxis: cada clase se pinta con
 * blanco, un gris o el rojo de acento (ver code-view.scss).
 */
export type TokenKind = 'keyword' | 'name' | 'string' | 'comment' | 'number' | 'punct' | 'accent';

/**
 * Valores que se calculan en el navegador después de hidratar. coffee lo edita el cursor
 * fantasma; push es el último push público que trae /api/live.
 */
export type LiveKey = 'localTime' | 'status' | 'coffee' | 'push';

export interface Token {
  kind: TokenKind;
  /** Texto tal como se ve. En un valor vivo es el valor neutro que lleva el HTML prerenderizado. */
  text: string;
  /** Símbolo definido en otro archivo: se pinta como enlace que abre su definición. */
  ref?: string;
  /** Enlace propio (CV, correo, perfiles). Solo se generan desde el contenido, nunca desde entradas. */
  href?: string;
  /** Valor que se actualiza en el navegador. */
  live?: LiveKey;
  /** Texto de la tarjeta al pasar el mouse, por ejemplo la traducción de la frase en latín. */
  note?: string;
}

export type CodeLine = Token[];

export type FileId = 'dayan.ts' | 'work.ts' | 'experience.ts' | 'principles.md' | 'contact.json';

export interface CodeFile {
  id: FileId;
  /** Lenguaje que muestra la barra de estado. */
  language: 'TypeScript' | 'Markdown' | 'JSON';
  lines: CodeLine[];
  /** Símbolos que define el archivo y la línea (base 0) donde se definen. */
  defines: Record<string, number>;
}

export const kw = (text: string): Token => ({ kind: 'keyword', text });
export const name = (text: string): Token => ({ kind: 'name', text });
export const comment = (text: string): Token => ({ kind: 'comment', text });
export const num = (text: string): Token => ({ kind: 'number', text });
export const punct = (text: string): Token => ({ kind: 'punct', text });
export const accent = (text: string): Token => ({ kind: 'accent', text });
export const ref = (symbol: string): Token => ({ kind: 'name', text: symbol, ref: symbol });

/** Cadena de TypeScript con comillas simples, escapada para que el código mostrado sea válido. */
export const str = (text: string): Token => ({ kind: 'string', text: singleQuote(text) });

/** Cadena de JSON con comillas dobles. */
export const jsonStr = (text: string): Token => ({ kind: 'string', text: JSON.stringify(text) });

export function singleQuote(text: string): string {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** Intercala un separador entre tokens, como `a, b, c`. */
export function joinTokens(tokens: readonly Token[], separator: Token): Token[] {
  return tokens.flatMap((token, i) => (i === 0 ? [token] : [{ ...separator }, token]));
}

/** Propiedad de un objeto: `  clave: valor,` y, si se pasa, un comentario al final. */
export function field(key: string, value: readonly Token[], note?: string): CodeLine {
  const line: CodeLine = [punct(`  ${key}: `), ...value, punct(',')];
  if (note) line.push(comment(`  // ${note}`));
  return line;
}

/** Bloque de comentario de documentación con un párrafo por línea. */
export function docBlock(paragraphs: readonly string[]): CodeLine[] {
  const body = paragraphs.flatMap((p, i) => (i === 0 ? [p] : ['', p]));
  return [
    [comment('/**')],
    ...body.map((p) => [comment(p ? ` * ${p}` : ' *')]),
    [comment(' */')],
  ];
}

/** Id para atributos HTML: los puntos no sirven en selectores sin escapar. */
export function fileSlug(id: FileId): string {
  return id.replace(/\./g, '-');
}
