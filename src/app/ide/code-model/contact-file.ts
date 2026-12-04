import { SiteContent } from '../../core/content/content.types';
import { CodeFile, CodeLine, Token, jsonStr, punct } from './tokens';

/**
 * Genera contact.json: correo, ubicación y enlaces, como JSON válido.
 * Recibe el contenido de un idioma; devuelve el archivo.
 *
 * Los únicos enlaces clicables del editor salen de aquí y del propio contenido: es la lista
 * blanca de la que habla el diseño de seguridad. Nada escrito por un visitante se vuelve enlace.
 */
export function contactFile(c: SiteContent): CodeFile {
  const { contact } = c;
  const linked = (text: string, href: string): Token => ({ ...jsonStr(text), href });
  const lines: CodeLine[] = [
    [punct('{')],
    [punct('  "email": '), linked(contact.email, `mailto:${contact.email}`), punct(',')],
    [punct('  "note": '), jsonStr(contact.text), punct(',')],
    [punct('  "location": '), jsonStr(contact.location), punct(',')],
    [punct('  "links": {')],
  ];
  contact.links.forEach((l, i) => {
    const comma = i < contact.links.length - 1 ? ',' : '';
    lines.push([punct('    '), jsonStr(l.label), punct(': '), linked(l.href, l.href), punct(comma)]);
  });
  lines.push([punct('  }')], [punct('}')]);
  return { id: 'contact.json', language: 'JSON', lines, defines: {} };
}
