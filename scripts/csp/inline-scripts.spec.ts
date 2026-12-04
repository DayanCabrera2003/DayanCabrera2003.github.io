import { describe, expect, it } from 'vitest';
import { executableInlineScripts } from './inline-scripts';

describe('executableInlineScripts', () => {
  it('devuelve el contenido de los scripts en línea sin tipo, con tipo JavaScript o module', () => {
    const html = [
      '<script>a()</script>',
      '<script type="text/javascript" id="ng-event-dispatch-contract">b()</script>',
      "<script type='module'>c()</script>",
    ].join('');
    expect(executableInlineScripts(html)).toEqual(['a()', 'b()', 'c()']);
  });

  it('ignora scripts externos y bloques de datos', () => {
    const html = [
      '<script src="main.js" type="module"></script>',
      '<script type="application/ld+json">{"a":1}</script>',
      '<script id="ng-state" type="application/json">{}</script>',
    ].join('');
    expect(executableInlineScripts(html)).toEqual([]);
  });

  it('conserva saltos de línea y espacios del contenido', () => {
    expect(executableInlineScripts('<script>\n  x();\n</script>')).toEqual(['\n  x();\n']);
  });

  it('no confunde atributos data-src o data-type con src o type', () => {
    const html = '<script data-src="x.js" data-type="application/json">a()</script>';
    expect(executableInlineScripts(html)).toEqual(['a()']);
  });

  it('trata como ejecutables los tipos JavaScript heredados', () => {
    const html = [
      '<script type="text/ecmascript">a()</script>',
      '<script type="application/ecmascript">b()</script>',
      '<script type="text/jscript">c()</script>',
    ].join('');
    expect(executableInlineScripts(html)).toEqual(['a()', 'b()', 'c()']);
  });
});
