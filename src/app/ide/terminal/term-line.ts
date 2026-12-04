import { FileId } from '../code-model/tokens';

/** Tono de un segmento. Como en el editor: blanco, grises y el rojo de acento. */
export type Tone = 'plain' | 'dim' | 'white' | 'red' | 'ok';

export interface Seg {
  text: string;
  tone: Tone;
  /** Enlace propio (CV, correo, perfiles). Solo sale del contenido, nunca de lo que escribe el visitante. */
  href?: string;
  /** Abre un archivo del editor en una línea (base 0). */
  goto?: { file: FileId; line: number };
  /** Texto del hover (title), por ejemplo el mito de Huginn y Muninn. */
  hint?: string;
}

/**
 * Contenido de una línea, sin identidad. Es lo que construyen los comandos y los constructores
 * de este archivo: el id no es asunto suyo, lo asigna el servicio de la terminal al imprimirla.
 */
export type TermLineInput =
  | { kind: 'text'; segs: Seg[] }
  /** Eco de lo que escribió el visitante, siempre como texto. */
  | { kind: 'prompt'; input: string }
  /** Cara ASCII animada junto a los datos de ./whoami. */
  | { kind: 'whoami'; rows: Array<[string, string]> };

/**
 * Línea ya impresa. El id incremental le da identidad estable al @for de la vista: sin él, al
 * recortar las líneas viejas o reemplazar la última, Angular recrearía nodos que no cambiaron.
 */
export type TermLine = TermLineInput & { id: number };

export const seg = (text: string, tone: Tone = 'plain', extra: Partial<Seg> = {}): Seg => ({ text, tone, ...extra });

export const line = (...segs: Seg[]): TermLineInput => ({ kind: 'text', segs });

/** Línea de un solo segmento: la forma más común. */
export const say = (text: string, tone: Tone = 'plain'): TermLineInput => line(seg(text, tone));

/** Reemplaza {clave} por su valor. Recibe la plantilla y los valores; devuelve el texto. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
