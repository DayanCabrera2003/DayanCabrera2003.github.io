import { Lang } from '../content/content.types';

/**
 * Contrato de /api/ask, compartido por la terminal y la función del servidor. Vive en core y no
 * en una carpeta aparte porque el servidor ya importa el contenido desde aquí y la app solo
 * compila lo que está bajo src/.
 */

/** Largo máximo de una pregunta, el mismo que acepta la terminal. */
export const MAX_QUESTION = 300;

export interface AskRequest {
  pregunta: string;
  idioma: Lang;
}

/** Respuesta verificada por Muninn: cada cita es el id de un fragmento de cv-context. */
export interface AskAnswer {
  tipo: 'respuesta';
  respuesta: string;
  citas: string[];
  /** Preguntas que le quedan hoy a este visitante. */
  restantes: number;
}

/**
 * Motivos por los que no hay respuesta. El servidor solo manda el motivo; el texto que se
 * muestra sale del contenido de cada idioma.
 */
export type AskFailureKind =
  | 'injection'
  | 'limite'
  | 'espera'
  | 'cerrado'
  | 'mantenimiento'
  | 'sin-respuesta'
  | 'error'
  /** La verificación anti-bots no pasó. */
  | 'bot';

export interface AskFailure {
  tipo: AskFailureKind;
}

export type AskResponse = AskAnswer | AskFailure;

/** Lo que devuelve GET /api/ask para ./status. Sin datos del visitante. */
export interface AskStatus {
  estado: 'abierto' | 'cerrado' | 'mantenimiento';
  usadas: number;
  tope: number;
}

export const FAILURE_KINDS: readonly AskFailureKind[] = [
  'injection',
  'limite',
  'espera',
  'cerrado',
  'mantenimiento',
  'sin-respuesta',
  'error',
  'bot',
];
