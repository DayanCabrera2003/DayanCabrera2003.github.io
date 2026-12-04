import { LastPush } from '../../src/app/core/live/last-push';

// Cuenta cuyos repositorios públicos se miran. Es pública y está en contact.json.
const USER = 'DayanCabrera2003';
const TIMEOUT_MS = 4000;

interface Repo {
  name?: unknown;
  pushed_at?: unknown;
  private?: unknown;
  fork?: unknown;
}

/**
 * Busca el repositorio público propio con el push más reciente. Recibe el token opcional y, para
 * las pruebas, el fetch a usar; devuelve el último push o null si GitHub falla.
 *
 * Se usa la lista de repositorios ordenada por push y no los eventos del usuario: los eventos
 * traen mensajes de commit y pushes a repositorios ajenos, y aquí solo hace falta un nombre y una
 * fecha. Se descartan forks y cualquier repositorio privado por si el token tuviera permisos de más.
 */
export async function lastPush(token: string | null, fetchFn: typeof fetch = fetch): Promise<LastPush | null> {
  const url = `https://api.github.com/users/${USER}/repos?type=owner&sort=pushed&direction=desc&per_page=10`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-live',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const response = await fetchFn(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) return null;
  const repos = (await response.json()) as Repo[];
  if (!Array.isArray(repos)) return null;
  const found = repos.find((r) => r.private === false && r.fork === false && typeof r.name === 'string' && typeof r.pushed_at === 'string');
  return found ? { repo: found.name as string, fecha: found.pushed_at as string } : null;
}
