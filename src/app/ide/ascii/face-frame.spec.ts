import { FACE_ROWS } from './face.data';
import { FaceState, nextFrame, staticFrame } from './face-frame';

// Generador fijo para que la prueba sea determinista.
const fixed = (value: number) => () => value;

describe('face-frame', () => {
  it('las filas tienen todas el mismo ancho', () => {
    expect(new Set(FACE_ROWS.map((r) => r.length)).size).toBe(1);
  });

  it('el cuadro estático es la cara tal cual', () => {
    expect(staticFrame(FACE_ROWS).map((r) => r.text)).toEqual([...FACE_ROWS]);
  });

  it('revela dos filas por cuadro y deja en blanco las que faltan', () => {
    const state: FaceState = { frame: 0, reveal: 0, burst: 0 };
    const rows = nextFrame(FACE_ROWS, state, fixed(0.99));
    expect(state.reveal).toBe(2);
    expect(rows[10].text.trim()).toBe('');
    expect(rows.every((r) => r.text.length === FACE_ROWS[0].length)).toBeTrue();
  });

  it('marca la línea de escaneo', () => {
    const state: FaceState = { frame: 4, reveal: FACE_ROWS.length, burst: 0 };
    const rows = nextFrame(FACE_ROWS, state, fixed(0.99));
    expect(rows[5].tone).toBe('scan');
  });
});
