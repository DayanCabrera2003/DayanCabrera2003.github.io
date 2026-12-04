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
    ['style-src', ["'self'", "'unsafe-inline'"]],
    ['font-src', ["'self'"]],
    ['img-src', ["'self'", 'data:']],
    ['connect-src', ["'self'"]],
    ['base-uri', ["'self'"]],
    ['object-src', ["'none'"]],
    ['require-trusted-types-for', ["'script'"]],
    // "default" solo existe para el script de BotID: ver src/app/core/startup/trusted-types.ts.
    ['trusted-types', ['angular', 'default']],
  ];
  return directives.map(([name, sources]) => `${name} ${sources.join(' ')}`).join('; ');
}
