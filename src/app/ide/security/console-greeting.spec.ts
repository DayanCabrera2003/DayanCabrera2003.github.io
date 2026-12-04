import { skullText } from '../../core/security/skull-art';
import { consoleGreeting } from './console-greeting';

describe('consoleGreeting', () => {
  it('lleva la calavera y las líneas, cada parte con su estilo', () => {
    const [format, skullStyle, textStyle] = consoleGreeting(['hola', 'prueba man corvo']);
    expect(format).toContain(skullText());
    expect(format).toContain('hola\nprueba man corvo');
    expect(format.split('%c').length - 1).toBe(2);
    expect(skullStyle).toContain('#ff2a4d');
    expect(textStyle).toContain('monospace');
  });
});
