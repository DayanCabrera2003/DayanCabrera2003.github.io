import { KeyLike, isDevtoolsShortcut } from './devtools-shortcut';

const key = (code: string, mods: Partial<KeyLike> = {}): KeyLike => ({
  key: code.replace('Key', '').toLowerCase(),
  code,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...mods,
});

describe('isDevtoolsShortcut', () => {
  it('reconoce F12 y los atajos de Windows, Linux y Mac', () => {
    expect(isDevtoolsShortcut({ ...key('F12'), key: 'F12' })).toBeTrue();
    expect(isDevtoolsShortcut(key('KeyI', { ctrlKey: true, shiftKey: true }))).toBeTrue();
    expect(isDevtoolsShortcut(key('KeyJ', { ctrlKey: true, shiftKey: true }))).toBeTrue();
    expect(isDevtoolsShortcut(key('KeyU', { ctrlKey: true }))).toBeTrue();
    expect(isDevtoolsShortcut({ ...key('KeyI', { metaKey: true, altKey: true }), key: 'ˆ' })).toBeTrue();
    expect(isDevtoolsShortcut(key('KeyU', { metaKey: true, altKey: true }))).toBeTrue();
  });

  it('no confunde atajos normales', () => {
    expect(isDevtoolsShortcut(key('KeyC', { ctrlKey: true }))).toBeFalse();
    expect(isDevtoolsShortcut(key('KeyK', { ctrlKey: true }))).toBeFalse();
    expect(isDevtoolsShortcut(key('KeyU', { ctrlKey: true, shiftKey: true }))).toBeFalse();
    expect(isDevtoolsShortcut(key('KeyI'))).toBeFalse();
  });
});
