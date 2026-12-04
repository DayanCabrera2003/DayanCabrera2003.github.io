import { fold, fuzzyFilter, matchScore } from './fuzzy';

describe('búsqueda difusa', () => {
  it('ignora mayúsculas y tildes', () => {
    expect(fold('Español')).toBe('espanol');
    expect(matchScore('espanol', 'Cambiar idioma a Español')).not.toBeNull();
  });

  it('prefiere el inicio, luego el contenido, luego las letras en orden', () => {
    expect(matchScore('wor', 'work.ts')).toBe(0);
    expect(matchScore('ts', 'work.ts')).toBe(6);
    expect(matchScore('wts', 'work.ts')).toBeGreaterThanOrEqual(1000);
    expect(matchScore('xyz', 'work.ts')).toBeNull();
  });

  it('filtra y ordena conservando el orden original entre empates', () => {
    const items = ['experience.ts', 'work.ts', './work', 'dayan.ts'];
    expect(fuzzyFilter('work', items, (x) => x)).toEqual(['work.ts', './work']);
    expect(fuzzyFilter('', items, (x) => x)).toEqual(items);
  });
});
