/**
 * Evento de registro de /api. Los campos están cerrados a propósito: tipo de resultado, modelo,
 * latencia y un prefijo del hash de la IP. Nunca la pregunta, la respuesta, la IP ni cabeceras.
 */
export interface LogEvent {
  ruta: 'ask' | 'live';
  resultado: string;
  modelo?: string;
  ms?: number;
  /** Primeros 8 caracteres del hash diario: alcanza para ver repeticiones en un día, no para identificar. */
  ip?: string;
  /** Modelos que fallaron antes de responder, con su status. */
  fallos?: string;
  /** Motivo interno (por ejemplo, por qué Muninn rechazó), sin texto del visitante. */
  detalle?: string;
}

export type Logger = (event: LogEvent) => void;

/** Registro en una línea JSON por evento: Vercel lo guarda tal cual en los logs de la función. */
export const consoleLog: Logger = (event) => console.log(JSON.stringify(event));
