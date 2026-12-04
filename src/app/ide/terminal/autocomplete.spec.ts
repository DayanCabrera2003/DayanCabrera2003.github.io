import { Command } from './command';
import { suggest } from './autocomplete';

const cmd = (name: string, hidden = false): Command => ({ name, hidden, run: () => {} });
const table = [cmd('./whoami'), cmd('./work'), cmd('./help'), cmd('clear'), cmd('git log', true)];

describe('suggest', () => {
  it('con ./ o / lista todos los comandos públicos', () => {
    expect(suggest('./', table)).toEqual(['./whoami', './work', './help']);
    expect(suggest('/', table)).toEqual(['./whoami', './work', './help']);
  });

  it('filtra por prefijo y no repite lo ya escrito', () => {
    expect(suggest('./w', table)).toEqual(['./whoami', './work']);
    expect(suggest('./work', table)).toEqual([]);
    expect(suggest('cl', table)).toEqual(['clear']);
  });

  it('nunca sugiere comandos escondidos ni nada con la entrada vacía', () => {
    expect(suggest('git', table)).toEqual([]);
    expect(suggest('', table)).toEqual([]);
  });
});
