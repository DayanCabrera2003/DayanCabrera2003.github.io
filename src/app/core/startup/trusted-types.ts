/**
 * Política "default" de Trusted Types. La CSP exige Trusted Types para todo lo que cargue o
 * ejecute código ('require-trusted-types-for script'); Angular usa su propia política ("angular").
 * El cliente de BotID, en cambio, carga su script asignando un texto a script.src, y sin una
 * política "default" el navegador lo bloquearía.
 *
 * Esta política es lo mínimo para eso: solo acepta URLs de scripts del propio dominio bajo la ruta
 * de BotID. No define createHTML ni createScript, así que innerHTML, eval y similares siguen
 * bloqueados igual que antes; cualquier otra URL de script devuelve null y el navegador la rechaza.
 */

/** Ruta fija desde la que Vercel sirve los scripts de BotID en cada proyecto. */
export const BOTID_SCRIPT_PREFIX = '/149e9513-01fa-4fb0-aad4-566afd725d1b/';

/**
 * Dice si una URL de script se puede cargar. Recibe la URL tal como llega (relativa o absoluta) y
 * el origen de la página; devuelve true solo para el mismo origen bajo la ruta de BotID.
 */
export function isAllowedScriptUrl(input: string, origin: string): boolean {
  let url: URL;
  try {
    url = new URL(input, origin);
  } catch {
    return false;
  }
  return url.origin === origin && url.pathname.startsWith(BOTID_SCRIPT_PREFIX);
}

// Los tipos de TypeScript todavía no traen la API de Trusted Types: se declara lo que se usa.
interface TrustedTypesFactory {
  createPolicy(name: string, rules: { createScriptURL: (input: string) => string | null }): unknown;
}

/**
 * Registra la política "default". Se llama una vez en main.ts, antes de arrancar Angular y BotID.
 * En navegadores sin Trusted Types no hace nada: ahí la CSP tampoco los exige.
 */
export function installDefaultTrustedTypesPolicy(): void {
  const factory = (globalThis as { trustedTypes?: TrustedTypesFactory }).trustedTypes;
  if (!factory) return;
  factory.createPolicy('default', {
    createScriptURL: (input) => (isAllowedScriptUrl(input, location.origin) ? input : null),
  });
}
