// El diseño actual usa Inter y Source Serif 4 desde Google Fonts. Se permiten esos dos orígenes
// mientras sea así; al autoalojar las fuentes se borran y la política queda solo en 'self'.
const FONT_STYLESHEET_ORIGINS = ['https://fonts.googleapis.com'];
const FONT_FILE_ORIGINS = ['https://fonts.gstatic.com'];

/**
 * Política CSP que va en la <meta> de cada HTML prerenderizado.
 * Recibe los hashes de los scripts en línea de ese archivo; devuelve el texto de la política.
 *
 * Los estilos van con 'unsafe-inline' y sin hashes a propósito: Angular inserta un <style> nuevo
 * cada vez que crea en el navegador un componente que no estaba en el prerender, y con hashes
 * esos estilos quedarían bloqueados. Nunca se inserta HTML de terceros, así que el riesgo es bajo.
 * base-uri y object-src van aquí porque una <meta> sí las admite y cierran dos vías de inyección
 * (cambiar la base de las URL relativas y cargar plugins). Las directivas que una <meta> no admite
 * (frame-ancestors y otras) van como cabecera en vercel.json.
 */
export function buildPolicy(scriptHashes: readonly string[]): string {
  const directives: Array<[string, string[]]> = [
    ['default-src', ["'self'"]],
    ['script-src', ["'self'", ...new Set(scriptHashes)]],
    ['style-src', ["'self'", "'unsafe-inline'", ...FONT_STYLESHEET_ORIGINS]],
    ['font-src', ["'self'", ...FONT_FILE_ORIGINS]],
    ['img-src', ["'self'", 'data:']],
    ['connect-src', ["'self'"]],
    ['base-uri', ["'self'"]],
    ['object-src', ["'none'"]],
    ['require-trusted-types-for', ["'script'"]],
    ['trusted-types', ['angular']],
  ];
  return directives.map(([name, sources]) => `${name} ${sources.join(' ')}`).join('; ');
}
