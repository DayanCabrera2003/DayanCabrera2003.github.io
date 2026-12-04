/**
 * Valor de coffee_today. El prerender lleva el inicial y el cursor fantasma lo va cambiando en el
 * navegador. Vive aquí y no en el efecto porque también lo usa el code-model, que no depende de
 * nada del navegador.
 */
export const COFFEE_START = 3;

/**
 * Valores que escribe el cursor fantasma, en orden y en bucle. El segundo ya pasa de 4 para que
 * el linter se queje pronto; después baja y vuelve a subir, como un día real.
 */
export const COFFEE_SEQUENCE: readonly number[] = [4, 5, 3, 6, 2, 4, 5];
