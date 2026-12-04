import { field, fileSlug, joinTokens, jsonStr, punct, str } from './tokens';

describe('tokens', () => {
  it('cita cadenas con comillas simples y escapa las internas', () => {
    expect(str("it's").text).toBe("'it\\'s'");
    expect(str('a\\b').text).toBe("'a\\\\b'");
  });

  it('cita cadenas JSON con comillas dobles', () => {
    expect(jsonStr('dice "hola"').text).toBe('"dice \\"hola\\""');
  });

  it('intercala un separador entre tokens', () => {
    const out = joinTokens([str('a'), str('b'), str('c')], punct(', '));
    expect(out.map((t) => t.text).join('')).toBe("'a', 'b', 'c'");
  });

  it('arma un campo con sangría, coma y comentario opcional', () => {
    expect(field('role', [str('dev')]).map((t) => t.text).join('')).toBe("  role: 'dev',");
    expect(field('now', [str('x')], 'hoy').map((t) => t.text).join('')).toBe("  now: 'x',  // hoy");
  });

  it('convierte el nombre de archivo en un id válido para HTML', () => {
    expect(fileSlug('contact.json')).toBe('contact-json');
  });
});
