import { SiteContent } from '../content/content.types';

/** Fragmento citable del CV. El id es el mismo en los dos idiomas. */
export interface CvFragment {
  id: string;
  text: string;
}

/**
 * Parte el contenido de un idioma en fragmentos con id estable: es el único contexto que recibe
 * el modelo de ./ask y la lista contra la que Muninn verifica las citas. Recibe el contenido;
 * devuelve los fragmentos en el orden del sitio.
 *
 * Sale del mismo contenido tipado que el editor, así que el modelo nunca sabe algo que el sitio
 * no muestre. Los enlaces no entran: la respuesta no debe llevar URLs (el filtro de salida las
 * bloquea), y el correo sí, porque es la forma de contacto que el sitio publica.
 */
export function cvContext(c: SiteContent): CvFragment[] {
  const fragments: CvFragment[] = [
    { id: 'profile', text: [c.intro.kicker, c.intro.headline, c.intro.lede, c.intro.availability].join(' ') },
  ];
  for (const k of c.work.cases) {
    fragments.push({
      id: `work.${k.id}`,
      text: [k.title, k.meta, `${k.fact}: ${k.factLabel}`, ...k.paragraphs, `Stack: ${k.stack}`].join(' '),
    });
  }
  for (const m of c.work.also) {
    fragments.push({ id: `also.${m.id}`, text: `${m.title} (${m.year}): ${m.text}` });
  }
  for (const r of c.experience.rows) {
    fragments.push({ id: `experience.${r.id}`, text: `${r.period} · ${r.place} · ${r.role}` });
  }
  fragments.push({ id: 'languages', text: c.experience.languages });
  c.principles.items.forEach((item, i) => fragments.push({ id: `principles.${i + 1}`, text: item }));
  fragments.push({ id: 'contact', text: `${c.contact.text} ${c.contact.email} · ${c.contact.location}` });
  return fragments;
}
