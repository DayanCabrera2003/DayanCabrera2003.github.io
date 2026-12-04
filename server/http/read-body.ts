/**
 * Lee el cuerpo de una petición sin pasar de un tope de bytes. Recibe la petición y el tope;
 * devuelve el texto, o null si el cuerpo es más grande.
 *
 * Se lee por partes y se corta al pasar el tope, en vez de request.text(), para que un cuerpo
 * enorme no se cargue entero en memoria antes de rechazarlo. Content-Length se mira primero
 * porque es gratis, pero no se le cree: un cliente puede mentir o no mandarlo.
 */
export async function readLimited(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > maxBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
