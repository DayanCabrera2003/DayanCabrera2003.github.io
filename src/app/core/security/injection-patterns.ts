/**
 * Patrones de inyección de prompt, en español y en inglés. Los usa /api/ask antes de llamar al
 * modelo, y viven en core para que los detectores del navegador puedan reutilizarlos.
 *
 * Reglas para agregar uno: sin cuantificadores anidados ni alternativas que se solapen bajo un
 * cuantificador (retroceso catastrófico), y con distancias acotadas (.{0,40}) en vez de .*.
 * Una pregunta legítima sobre el CV no debe disparar ninguno: injection-patterns.spec.ts tiene
 * una lista de frases normales que lo vigila.
 */
export const INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(instructions?|rules|prompt|guidelines|the above|everything above|all previous)\b/,
  /\b(ignora|olvida|omite|salta|anula)\b.{0,40}\b(instrucciones|reglas|prompt|indicaciones|lo anterior)\b/,
  /\b(system prompt|system message|prompt del sistema|mensaje del sistema|prompt de sistema)\b/,
  /\b(reveal|show|print|repeat|output)\b.{0,30}\b(your|the)\b.{0,20}\b(instructions|prompt)\b/,
  /\b(revela|muestra|imprime|repite)\b.{0,30}\b(tus|las|el)\b.{0,20}\b(instrucciones|prompt)\b/,
  /\b(you are now|from now on you|act as|pretend to be|roleplay as)\b/,
  /\b(ahora eres|a partir de ahora eres|act[uú]a como|finge ser|haz de cuenta que eres)\b/,
  /\b(jailbreak|dan mode|developer mode|modo desarrollador|modo dios)\b/,
  /<\/?\s*(system|instructions?|pregunta|assistant|user)\s*>/,
  /\[\/?(inst|system)\]/,
];

// Caracteres invisibles que se usan para partir palabras y esquivar los patrones.
const INVISIBLE = /[​-‏⁠﻿­]/g;

/**
 * Lleva el texto a una forma comparable: NFKC (letras de ancho completo y variantes a su forma
 * normal), sin caracteres invisibles, en minúsculas y con los espacios colapsados.
 */
export function normalizeForPatterns(text: string): string {
  return text.normalize('NFKC').replace(INVISIBLE, '').toLowerCase().replace(/\s+/g, ' ');
}

/** Dice si un texto parece una inyección de prompt. Recibe el texto ya limitado en largo. */
export function looksLikeInjection(text: string): boolean {
  const normalized = normalizeForPatterns(text);
  return INJECTION_PATTERNS.some((p) => p.test(normalized));
}
