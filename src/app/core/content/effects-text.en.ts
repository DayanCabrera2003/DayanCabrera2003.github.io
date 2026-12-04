import { EffectsText } from './content.types';

export const EFFECTS_EN: EffectsText = {
  ghost: 'dayan',
  lint: {
    caffeine: 'coffee_today = {n}. The recommended value is ≤ 4. Consider a glass of water.',
    afterthought: "'security' is declared before use ✔",
    warning: 'warning',
    info: 'info',
  },
  problems: {
    label: 'PROBLEMS',
    empty: 'No problems. For now.',
    statusLabel: '{n} warnings: show problems',
    panelsLabel: 'Panels',
  },
  sound: { on: '♪ sound: on', off: '♪ sound: off', label: 'Sound' },
  palette: {
    label: 'Command palette',
    placeholder: 'search a file, a symbol or a command…',
    empty: 'nothing matches',
    shortcut: 'Ctrl+K',
    openLabel: 'Ctrl+K: open the command palette',
    switchLang: 'Switch language to Español',
    downloadCv: 'Download the CV',
    kinds: { file: 'file', symbol: 'symbol', command: 'command', lang: 'language', cv: 'cv' },
  },
};
