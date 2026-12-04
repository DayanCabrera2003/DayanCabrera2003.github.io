import { EffectsText } from './content.types';

export const EFFECTS_ES: EffectsText = {
  ghost: 'dayan',
  lint: {
    caffeine: 'coffee_today = {n}. El valor recomendado es ≤ 4. Considera un vaso de agua.',
    afterthought: "'security' se declara antes de usarse ✔",
    warning: 'advertencia',
    info: 'info',
  },
  problems: {
    label: 'PROBLEMAS',
    empty: 'Sin problemas. Por ahora.',
    statusLabel: '{n} advertencias: ver problemas',
    panelsLabel: 'Paneles',
  },
  sound: { on: '♪ sonido: on', off: '♪ sonido: off', label: 'Sonido' },
  palette: {
    label: 'Paleta de comandos',
    placeholder: 'busca un archivo, un símbolo o un comando…',
    empty: 'nada coincide',
    shortcut: 'Ctrl+K',
    openLabel: 'Ctrl+K: abrir la paleta de comandos',
    switchLang: 'Cambiar idioma a English',
    downloadCv: 'Descargar el CV',
    kinds: { file: 'archivo', symbol: 'símbolo', command: 'comando', lang: 'idioma', cv: 'cv' },
  },
};
