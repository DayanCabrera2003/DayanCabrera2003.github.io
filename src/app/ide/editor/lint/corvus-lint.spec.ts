import { CONTENT_EN } from '../../../core/content/content.en';
import { CONTENT_ES } from '../../../core/content/content.es';
import { dayanFile } from '../../code-model/dayan-file';
import { MAX_COFFEE, RULE_AFTERTHOUGHT, RULE_CAFFEINE, corvusLint, liveLine } from './corvus-lint';

describe('corvusLint', () => {
  const lint = (coffee: number, c = CONTENT_ES) =>
    corvusLint({ file: dayanFile(c), coffee, securityComment: c.ide.securityComment, text: c.effects.lint });

  it('con el café en el límite no hay advertencias, solo la celebración de la seguridad', () => {
    const out = lint(MAX_COFFEE);
    expect(out.map((d) => d.rule)).toEqual([RULE_AFTERTHOUGHT]);
    expect(out[0].severity).toBe('info');
    expect(out[0].line).toBe(1);
  });

  it('más de 4 cafés dispara no-excessive-caffeine en la línea de coffee_today', () => {
    const file = dayanFile(CONTENT_ES);
    const [warning] = lint(5);
    expect(warning.rule).toBe(RULE_CAFFEINE);
    expect(warning.severity).toBe('warning');
    expect(warning.line).toBe(liveLine(file, 'coffee'));
    expect(warning.message).toContain('coffee_today = 5');
  });

  it('los mensajes salen del contenido del idioma', () => {
    expect(lint(6, CONTENT_EN)[1].message).toBe("'security' is declared before use ✔");
  });
});
