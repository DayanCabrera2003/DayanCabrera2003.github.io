// Tipos de <script> que el navegador ejecuta. Los demás (JSON, JSON-LD) son datos:
// la CSP no los evalúa y no necesitan hash. Se incluyen también los tipos JavaScript heredados
// porque el navegador los ejecuta: omitir uno dejaría ese script sin hash y bloqueado por la CSP.
const EXECUTABLE_TYPES = new Set([
  '',
  'text/javascript',
  'application/javascript',
  'text/ecmascript',
  'application/ecmascript',
  'text/jscript',
  'module',
]);

// Se usa una expresión regular y no un parser HTML porque la entrada es siempre el HTML que
// genera Angular, conocido y sin scripts anidados. Así el build no suma una dependencia.
const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
// Se exige un espacio antes del nombre para que data-type o data-src no cuenten como type o src.
const TYPE_RE = /\stype\s*=\s*["']?([^"'\s>]+)/i;
const SRC_RE = /\ssrc\s*=/i;

/**
 * Contenido de cada script en línea que el navegador ejecutaría.
 * Recibe un documento HTML; devuelve los textos en orden de aparición, sin modificar.
 */
export function executableInlineScripts(html: string): string[] {
  const scripts: string[] = [];
  for (const match of html.matchAll(SCRIPT_RE)) {
    const attrs = match[1];
    const body = match[2];
    if (SRC_RE.test(attrs)) continue;
    const type = (attrs.match(TYPE_RE)?.[1] ?? '').toLowerCase();
    if (!EXECUTABLE_TYPES.has(type)) continue;
    scripts.push(body);
  }
  return scripts;
}
