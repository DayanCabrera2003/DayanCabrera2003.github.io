import { describe, expect, it } from 'vitest';
import { inlineEventHandlers } from './inline-handlers';

describe('inlineEventHandlers', () => {
  it('detecta onload en un link', () => {
    const html =
      '<head><link rel="stylesheet" href="a.css" media="print" onload="this.media=\'all\'"></head>';
    expect(inlineEventHandlers(html)).toEqual(['onload']);
  });

  it('ignora onload= dentro del texto', () => {
    expect(inlineEventHandlers('<p>usa onload="x" en el HTML</p>')).toEqual([]);
  });

  it('devuelve cada manejador encontrado en orden', () => {
    expect(inlineEventHandlers('<a onclick="a()"><img onerror="b()"></a>')).toEqual([
      'onclick',
      'onerror',
    ]);
  });
});
