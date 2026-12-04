/** Una llamada a un modelo de chat, sin herramientas ni historial. */
export interface ChatCall {
  model: string;
  system: string;
  user: string;
  maxTokens: number;
  signal: AbortSignal;
}

/** Devuelve el texto de la respuesta del modelo o lanza ChatError. */
export type ChatFn = (call: ChatCall) => Promise<string>;

/**
 * Fallo de una llamada. status es el HTTP del proveedor (0 si no hubo respuesta: red o tiempo
 * agotado). Lo usa Huginn para decidir si probar el siguiente modelo.
 */
export class ChatError extends Error {
  override readonly name = 'ChatError';

  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
