import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../../src/app/core/config/site';
import { CONTENT_EN } from '../../src/app/core/content/content.en';
import { CONTENT_ES } from '../../src/app/core/content/content.es';
import { CROW_REST } from '../../src/app/ide/effects/crow/crow-art';
import { curlCard } from './card';

describe('tarjeta de curl', () => {
  const card = curlCard(CONTENT_EN, CONTENT_ES);

  it('lleva los datos de ./whoami y el contacto, sacados del contenido', () => {
    for (const [, value] of CONTENT_EN.terminal.whoami.rows) expect(card).toContain(value);
    expect(card).toContain(CONTENT_EN.contact.email);
    expect(card).toContain('https://github.com/DayanCabrera2003');
    expect(card).toContain(`${SITE_URL}/assets/Dayan_Cabrera_Corvo_CV.pdf`);
  });

  it('empieza con el cuervo y el nombre', () => {
    expect(card).toContain(CROW_REST[1].trim());
    expect(card).toContain('DAYAN CABRERA CORVO');
  });

  it('apunta al sitio en los dos idiomas', () => {
    expect(card).toContain(`${SITE_URL}/`);
    expect(card).toContain(`${SITE_URL}/es/`);
  });

  it('es texto plano: sin HTML ni secuencias de escape de terminal', () => {
    expect(card).not.toMatch(/<[a-z!/]/i);
    expect(card).not.toContain('\u001b');
  });

  it('cabe en una terminal de 100 columnas', () => {
    for (const line of card.split('\n')) expect(line.length, line).toBeLessThanOrEqual(100);
  });
});
