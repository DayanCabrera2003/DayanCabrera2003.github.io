/** Lo que se mira de una tecla; KeyboardEvent lo cumple. */
export type KeyLike = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>;

// Letras de los atajos de DevTools (I: inspector, J: consola, C: selector) y de ver el código (U).
const DEVTOOLS_KEYS = ['KeyI', 'KeyJ', 'KeyC'];

/**
 * Dice si una tecla es un atajo para abrir DevTools o ver el código fuente: F12, Ctrl+Shift+I/J/C,
 * Ctrl+U y sus equivalentes de Mac (Cmd+Opt+I/J/C/U). Se mira code y no key porque en Mac Opt
 * cambia la letra que llega en key.
 */
export function isDevtoolsShortcut(e: KeyLike): boolean {
  if (e.key === 'F12') return true;
  if (e.ctrlKey && e.shiftKey && DEVTOOLS_KEYS.includes(e.code)) return true;
  if (e.metaKey && e.altKey && [...DEVTOOLS_KEYS, 'KeyU'].includes(e.code)) return true;
  return e.ctrlKey && !e.shiftKey && !e.altKey && e.code === 'KeyU';
}
