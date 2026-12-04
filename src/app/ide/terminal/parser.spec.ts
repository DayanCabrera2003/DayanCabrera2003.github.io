import { Command } from './command';
import { MAX_INPUT, findCommand, normalize } from './parser';

const cmd = (name: string, extra: Partial<Command> = {}): Command => ({ name, run: () => {}, ...extra });
const table = [cmd('./help'), cmd('git log'), cmd('./ask', { takesArgs: true }), cmd(':(){ :|:& };:', { aliases: [':(){:|:&};:'] })];

describe('parser', () => {
  it('recorta, colapsa espacios y limita el largo', () => {
    expect(normalize('  git    log  ')).toBe('git log');
    expect(normalize('x'.repeat(MAX_INPUT + 50)).length).toBe(MAX_INPUT);
  });

  it('encuentra comandos exactos y con argumentos', () => {
    expect(findCommand('./help', table)?.command.name).toBe('./help');
    expect(findCommand('git log', table)?.command.name).toBe('git log');
    expect(findCommand('./ask hola qué tal', table)).toEqual(jasmine.objectContaining({ args: 'hola qué tal' }));
    expect(findCommand('./ask', table)?.args).toBe('');
  });

  it('no acepta argumentos en comandos que no los llevan, ni prefijos', () => {
    expect(findCommand('./help me', table)).toBeNull();
    expect(findCommand('./hel', table)).toBeNull();
    expect(findCommand('./askx', table)).toBeNull();
  });

  it('reconoce alias', () => {
    expect(findCommand(':(){:|:&};:', table)?.command.name).toBe(':(){ :|:& };:');
  });
});
