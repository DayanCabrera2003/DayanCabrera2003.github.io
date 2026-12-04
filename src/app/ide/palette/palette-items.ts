import { Lang, SiteContent } from '../../core/content/content.types';
import { FileId } from '../code-model/tokens';
import { Workspace } from '../code-model/workspace';
import { Command } from '../terminal/command';

export type PaletteAction =
  | { kind: 'file'; file: FileId }
  | { kind: 'symbol'; file: FileId; line: number }
  | { kind: 'command'; name: string }
  | { kind: 'lang'; lang: Lang }
  | { kind: 'cv'; href: string };

export interface PaletteItem {
  /** Estable entre idiomas y búsquedas: sirve de identidad en el @for y de id del DOM. */
  id: string;
  label: string;
  /** Texto secundario: tipo, ubicación o descripción. */
  detail: string;
  action: PaletteAction;
}

/**
 * Todo lo que se puede buscar en la paleta: archivos, símbolos, comandos públicos de la terminal,
 * cambio de idioma y descarga del CV. Función pura: recibe el contenido, el workspace, la tabla
 * de comandos y el idioma actual; devuelve la lista en el orden en que se muestra sin búsqueda.
 *
 * Los comandos que piden argumentos (./ask) quedan fuera: la paleta ejecuta, no pide texto.
 */
export function paletteItems(c: SiteContent, ws: Workspace, commands: readonly Command[], lang: Lang): PaletteItem[] {
  const p = c.effects.palette;
  const files = ws.files.map<PaletteItem>((f) => ({
    id: `file-${f.id}`,
    label: f.id,
    detail: p.kinds.file,
    action: { kind: 'file', file: f.id },
  }));
  const symbols = Object.entries(ws.symbols).map<PaletteItem>(([name, info]) => ({
    id: `symbol-${name}`,
    label: name,
    detail: `${p.kinds.symbol} · ${info.file}:${info.line + 1}`,
    action: { kind: 'symbol', file: info.file, line: info.line },
  }));
  const runnable = commands.filter((cmd) => !cmd.hidden && !cmd.takesArgs);
  const cmds = runnable.map<PaletteItem>((cmd) => ({
    id: `command-${cmd.name}`,
    label: cmd.name,
    detail: c.terminal.descriptions[cmd.name] ?? p.kinds.command,
    action: { kind: 'command', name: cmd.name },
  }));
  const other: Lang = lang === 'en' ? 'es' : 'en';
  return [
    ...files,
    ...symbols,
    ...cmds,
    { id: 'lang', label: p.switchLang, detail: p.kinds.lang, action: { kind: 'lang', lang: other } },
    { id: 'cv', label: p.downloadCv, detail: p.kinds.cv, action: { kind: 'cv', href: c.terminal.cv.href } },
  ];
}
