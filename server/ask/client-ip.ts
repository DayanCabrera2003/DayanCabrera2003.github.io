/**
 * IP del visitante tal como la fija Vercel. Recibe la petición; devuelve la IP o 'desconocida'.
 *
 * Vercel sobrescribe x-vercel-forwarded-for, x-real-ip y x-forwarded-for con la IP real de la
 * conexión y no deja pasar las que manda el cliente, así que aquí no hay suplantación posible.
 * Fuera de Vercel (pruebas) puede faltar: todas esas peticiones comparten un mismo contador.
 */
export function clientIp(request: Request): string {
  const raw =
    request.headers.get('x-vercel-forwarded-for') ??
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for') ??
    '';
  return raw.split(',')[0].trim() || 'desconocida';
}

/**
 * Grupo de la IP para los límites: la IPv4 tal cual y la IPv6 recortada a su /64. Un proveedor
 * le da a cada cliente un /64 entero, así que contar por dirección IPv6 dejaría saltarse el
 * límite cambiando los últimos bits. Recibe la IP; devuelve el grupo como texto.
 */
export function ipGroup(ip: string): string {
  const clean = ip.trim().toLowerCase().replace(/%.*$/, '');
  if (!clean.includes(':')) return clean;
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(clean);
  if (mapped) return mapped[1];
  const [head, tail] = clean.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? [] : Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0');
  const full = [...left, ...zeros, ...right];
  return `${full.slice(0, 4).map((part) => part.padStart(4, '0')).join(':')}::/64`;
}
