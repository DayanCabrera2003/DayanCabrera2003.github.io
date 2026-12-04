// Se busca solo dentro de una etiqueta (entre "<nombre" y el primer ">") para no confundir
// atributos con texto que mencione "onload=". Como en inline-scripts, basta una expresión regular
// porque la entrada es el HTML que genera Angular.
// La expresión también recorre el contenido de <script> y de los bloques JSON, así que una cadena
// como "<b onclick=" dentro de uno haría fallar el build. Se acepta porque el error solo bloquea:
// nunca deja pasar algo inseguro, y basta reescribir esa cadena para continuar.
const HANDLER_RE = /<[a-z][^>]*?\s(on[a-z]+)\s*=/gi;

/**
 * Nombres de los atributos de evento en línea (onload, onclick...) que tiene un documento HTML.
 * Recibe el HTML; devuelve los nombres en minúsculas y en orden de aparición.
 * Solo detecta el primer manejador de cada etiqueta.
 */
export function inlineEventHandlers(html: string): string[] {
  return Array.from(html.matchAll(HANDLER_RE), (match) => match[1].toLowerCase());
}
