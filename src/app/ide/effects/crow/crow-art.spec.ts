import { CROW_LOOK, CROW_REST, crowRows, mirror } from './crow-art';

describe('arte del cuervo', () => {
  it('tiene tres filas del mismo ancho', () => {
    expect(CROW_REST.length).toBe(3);
    expect(new Set(CROW_REST.map((r) => r.length)).size).toBe(1);
  });

  it('el cuervo que mira a la terminal es el espejo exacto del que descansa', () => {
    expect(mirror(['/(o>'])).toEqual(['<o)\\']);
    expect(mirror(CROW_LOOK)).toEqual([...CROW_REST]);
  });

  it('parte la fila del ojo para poder colorearlo y lo cierra al parpadear', () => {
    const open = crowRows('rest', false);
    const eyeRow = open.find((r) => r.eye)!;
    expect(eyeRow.eye).toBe('o');
    expect(eyeRow.before + eyeRow.eye + eyeRow.after).toBe(CROW_REST[open.indexOf(eyeRow)]);
    expect(crowRows('rest', true).find((r) => r.eye)?.eye).toBe('-');
  });
});
