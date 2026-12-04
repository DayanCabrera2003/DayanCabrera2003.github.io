/** Minúsculas y sin tildes: "Español" y "espanol" deben coincidir. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Puntaje de coincidencia de una búsqueda con un texto. Recibe ambos; devuelve null si no
 * coincide, y si coincide un número menor cuanto mejor: empieza igual (0), contiene la búsqueda
 * (1 más la posición) o tiene sus letras en orden con huecos (1000 más los huecos).
 */
export function matchScore(query: string, text: string): number | null {
  const q = fold(query.trim());
  const t = fold(text);
  if (!q) return 0;
  if (t.startsWith(q)) return 0;
  const at = t.indexOf(q);
  if (at >= 0) return 1 + at;
  let gaps = 0;
  let from = 0;
  for (const ch of q) {
    const i = t.indexOf(ch, from);
    if (i < 0) return null;
    gaps += i - from;
    from = i + 1;
  }
  return 1000 + gaps;
}

/**
 * Filtra y ordena por puntaje, conservando el orden original entre empates. Recibe la búsqueda,
 * los elementos y cómo leer el texto de cada uno.
 */
export function fuzzyFilter<T>(query: string, items: readonly T[], text: (item: T) => string): T[] {
  return items
    .map((item, index) => ({ item, index, score: matchScore(query, text(item)) }))
    .filter((x): x is { item: T; index: number; score: number } => x.score !== null)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map((x) => x.item);
}
