/**
 * Contrato de /api/live: el último push público de Dayan. Solo nombre del repositorio y fecha
 * ISO; nunca mensajes de commit. Lo comparten la función del servidor y el editor.
 */
export interface LastPush {
  repo: string;
  fecha: string;
}
