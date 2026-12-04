/**
 * Topes de ./ask. Son constantes del código y no variables de entorno a propósito: cambiarlos es
 * una decisión de costo y de abuso que tiene que quedar en el historial de git.
 */
export const LIMITS = {
  /** Preguntas por día entre todos los visitantes (día de Asunción). */
  globalPerDay: 15,
  /** Preguntas por día por IP (o por /64 en IPv6). */
  ipPerDay: 3,
  /** Segundos mínimos entre dos preguntas de la misma IP. */
  ipCooldownSeconds: 20,
  /** Red de seguridad de la marca "petición en curso" si la función muere sin liberarla. */
  inFlightSeconds: 30,
  /** Intentos de inyección que bloquean la IP hasta el día siguiente. */
  injectionsToBlock: 2,
  /** Vida de los contadores diarios: el día lleva fecha en la clave, esto solo limpia. */
  dayKeySeconds: 2 * 24 * 60 * 60,
  /** Tope del cuerpo de la petición: una pregunta de 300 caracteres en UTF-8 entra de sobra. */
  maxBodyBytes: 2048,
} as const;

/** Llamada al modelo: respaldo y tiempos del diseño de seguridad. */
export const MODEL_LIMITS = {
  maxAttempts: 3,
  perModelMs: 8000,
  totalMs: 20000,
  maxTokens: 300,
} as const;
