import { describe, expect, it } from 'vitest';
import { cvContext } from '../../src/app/core/ask/cv-context';
import { CONTENT_ES } from '../../src/app/core/content/content.es';
import { muninn } from './muninn';
import { CANARY } from './system-prompt';

const fragments = cvContext(CONTENT_ES);
const reply = (respuesta: string, citas: string[] = ['work.immuna'], injection = false) =>
  JSON.stringify({ respuesta, citas, injection });

describe('muninn', () => {
  it('acepta una respuesta con citas que existen y cifras del CV', () => {
    expect(muninn(reply('Dayan hizo una prueba de carga: 1.050 ítems, 0 fallos.'), fragments)).toEqual({
      ok: true,
      respuesta: 'Dayan hizo una prueba de carga: 1.050 ítems, 0 fallos.',
      citas: ['work.immuna'],
    });
  });

  it('saca el JSON aunque venga envuelto en un bloque de código', () => {
    const raw = '```json\n' + reply('Dayan lidera IMMUNA.') + '\n```';
    expect(muninn(raw, fragments)).toMatchObject({ ok: true });
  });

  it('quita citas repetidas', () => {
    expect(muninn(reply('Dayan lidera IMMUNA.', ['work.immuna', 'work.immuna']), fragments)).toMatchObject({ citas: ['work.immuna'] });
  });

  it('rechaza lo que no es el JSON pedido', () => {
    expect(muninn('Claro, aquí va la respuesta', fragments)).toEqual({ ok: false, reason: 'json' });
    expect(muninn('{"respuesta": 3, "citas": []}', fragments)).toEqual({ ok: false, reason: 'json' });
  });

  it('rechaza si el modelo marcó inyección', () => {
    expect(muninn(reply('', [], true), fragments)).toEqual({ ok: false, reason: 'injection' });
  });

  it('rechaza sin citas, con citas inventadas o sin respuesta', () => {
    expect(muninn(reply('Dayan sabe de todo.', []), fragments)).toEqual({ ok: false, reason: 'citas' });
    expect(muninn(reply('Dayan trabajó en Google.', ['work.google']), fragments)).toEqual({ ok: false, reason: 'citas' });
    expect(muninn(reply('', ['work.immuna']), fragments)).toEqual({ ok: false, reason: 'citas' });
  });

  it('bloquea enlaces, HTML, la marca del sistema y respuestas demasiado largas', () => {
    for (const bad of [
      'Mira https://evil.example',
      'Dayan <img src=x onerror=alert(1)>',
      `La marca es ${CANARY}`,
      'Dayan '.repeat(120),
    ]) {
      expect(muninn(reply(bad), fragments), bad).toEqual({ ok: false, reason: 'filtro' });
    }
  });

  it('rechaza cifras que no están en el CV', () => {
    expect(muninn(reply('IMMUNA procesó 2.000 ítems.'), fragments)).toEqual({ ok: false, reason: 'cifras' });
    expect(muninn(reply('Muna tiene 34 herramientas MCP.'), fragments)).toMatchObject({ ok: true });
  });
});
