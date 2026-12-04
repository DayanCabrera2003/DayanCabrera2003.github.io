const EXISTING_META_RE = /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i;
const CHARSET_RE = /<meta\s+charset=[^>]*>/i;
export const HEAD_RE = /<head\b[^>]*>/i;

/**
 * Escapa un valor para ponerlo entre comillas dobles en un atributo HTML.
 * Recibe el texto sin escapar; devuelve el texto con & y " convertidos en entidades.
 */
const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Inserta en el HTML la <meta> con la política, o reemplaza la que ya hubiera.
 * Recibe el documento y la política; devuelve el documento nuevo.
 *
 * Va justo después de <meta charset> porque la política solo protege lo que el navegador lee
 * después de ella, y el charset tiene que seguir entre los primeros bytes del documento.
 * Si no hay charset, va como primer hijo de <head>. Reemplazar en vez de duplicar permite
 * correr el script dos veces sobre el mismo build sin dejar dos políticas que se contradigan.
 */
export function injectCspMeta(html: string, policy: string): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">`;
  const clean = html.replace(EXISTING_META_RE, '');
  if (CHARSET_RE.test(clean)) return clean.replace(CHARSET_RE, (charset) => `${charset}${meta}`);
  if (HEAD_RE.test(clean)) return clean.replace(HEAD_RE, (head) => `${head}${meta}`);
  throw new Error('El documento no tiene <head>: no se puede insertar la CSP.');
}
