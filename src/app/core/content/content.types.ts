// Tipos del contenido del sitio. El contenido vive como datos tipados por idioma
// (content.en.ts, content.es.ts) en lugar de claves sueltas de traducción, porque
// las secciones son listas (casos, experiencia) y así cada idioma se edita como un
// documento completo, sin perder la correspondencia entre ambos.

import { AttackKind } from '../security/attack-patterns';

export type Lang = 'en' | 'es';

export interface Link {
  label: string;
  href: string;
}

export interface CaseStudy {
  id: string;
  /** Nombre del caso como identificador en el código del editor (IMMUNA, Sobit, OkAction). */
  symbol: string;
  /** Una o dos frases para la tarjeta que aparece al pasar el mouse sobre el símbolo. */
  summary: string;
  meta: string;
  title: string;
  /** Dato principal del caso: lo que se pretende que el lector recuerde. */
  fact: string;
  factLabel: string;
  paragraphs: string[];
  stack: string;
}

export interface MinorWork {
  /** Id estable entre idiomas: con él se citan los fragmentos del CV en ./ask. */
  id: string;
  title: string;
  year: string;
  text: string;
}

export interface ExperienceRow {
  /** Id estable entre idiomas: con él se citan los fragmentos del CV en ./ask. */
  id: string;
  period: string;
  place: string;
  role: string;
}

/** Textos propios del editor. Las claves del código (name, role...) no se traducen; los valores sí. */
export interface IdeText {
  /** Frase personal. Va en latín en ambos idiomas; la traducción aparece al pasar el mouse. */
  motto: { latin: string; author: string; source: string; translation: string };
  /** Segunda línea de dayan.ts: la seguridad se declara antes que todo lo demás. */
  securityComment: string;
  profile: {
    role: string;
    location: string;
    cares: string[];
    openTo: string;
    nowComment: string;
    liveComment: string;
    /** Comentario de last_push, el último push público que trae /api/live. */
    pushComment: string;
  };
  status: { online: string; asleep: string };
  explorer: string;
  filesLabel: string;
  menuOpen: string;
  menuClose: string;
  hoverHint: string;
  langLabel: string;
}

/**
 * Textos de la terminal. Van en su propio archivo por idioma porque son muchos, pero son parte
 * del contenido tipado igual que el resto: ningún texto visible se escribe en un componente.
 */
export interface TerminalText {
  label: string;
  prompt: string;
  inputLabel: string;
  chipsLabel: string;
  boot: string[];
  invite: string;
  notFound: string;
  tryHelp: string;
  /** Descripción de cada comando público, por nombre exacto. */
  descriptions: Record<string, string>;
  helpHidden: string;
  whoami: { loading: string; rows: Array<[string, string]> };
  workTip: string;
  cv: { href: string; downloading: string; done: string };
  status: {
    dayan: string;
    online: string;
    asleep: string;
    ask: string;
    /** {left} y {total}: preguntas que quedan hoy entre todos y el tope del día. */
    askOpen: string;
    askClosed: string;
    askMaintenance: string;
    askUnknown: string;
    site: string;
    siteValue: string;
  };
  privacy: string[];
  forget: string;
  ask: {
    usage: string;
    /** Nombres de las dos etapas, el texto de cada una y el mito en una línea para el hover. */
    huginn: string;
    huginnHint: string;
    drafting: string;
    muninn: string;
    muninnHint: string;
    /** {n}: cantidad de citas, todas verificadas. */
    verified: string;
    rejectedCitation: string;
    rejectedInjection: string;
    sources: string;
    /** {n}: preguntas que le quedan hoy al visitante. */
    remaining: string;
    notInCv: string;
    injection: string;
    limit: string;
    wait: string;
    closed: string;
    maintenance: string;
    asleep: string;
    network: string;
    /** La verificación anti-bots no pasó: puede ser un humano con un bloqueador, así que sin calavera. */
    bot: string;
  };
  crow: { question: string; accepted: string; declined: string; welcomeBack: string; attempts: string };
  hidden: {
    sudoPassword: string;
    sudoGranted: string;
    mailSubject: string;
    rmRf: string;
    rmRfEnd: string;
    passwd: string[];
    ssh: string;
    nmap: string[];
    curl: string;
    forkBomb: string;
    sudoSu: string;
    chmod: string;
    nestEmpty: string;
    nestProgress: string;
  };
  man: string[];
}

/**
 * Textos de los efectos del IDE: cursor fantasma, linter, panel de problemas, sonido y paleta de
 * comandos. Como los de la terminal, viven en su propio archivo por idioma.
 */
export interface EffectsText {
  /** Nombre que lleva la bandera del cursor fantasma. */
  ghost: string;
  lint: {
    /** Mensaje de no-excessive-caffeine; {n} es el valor actual de coffee_today. */
    caffeine: string;
    /** Mensaje de no-afterthought: el linter celebra que la seguridad va primero. */
    afterthought: string;
    warning: string;
    info: string;
  };
  problems: {
    label: string;
    empty: string;
    /** Nombre accesible del contador de la barra de estado; {n} es la cantidad. */
    statusLabel: string;
    panelsLabel: string;
  };
  sound: { on: string; off: string; label: string };
  palette: {
    label: string;
    placeholder: string;
    empty: string;
    /** Texto del botón de la barra de estado que abre la paleta. */
    shortcut: string;
    openLabel: string;
    switchLang: string;
    downloadCv: string;
    kinds: { file: string; symbol: string; command: string; lang: string; cv: string };
  };
}

/** Una de las versiones del registro de la calavera para un tipo de ataque. */
export interface AttackVariant {
  /** Comprobaciones que se teclean después de la del payload: [qué se revisa, resultado]. */
  checks: Array<[string, string]>;
  /** Cierre: la primera línea en blanco, la segunda en gris. */
  outro: [string, string];
}

/**
 * Textos de la reacción a ataques: la calavera, el aviso de DevTools y el mensaje de consola.
 * Varias versiones por tipo de ataque para que quien insiste no lea siempre lo mismo.
 */
export interface AttackText {
  dialogLabel: string;
  /** Cartel parpadeante; {kind} es el nombre del ataque. */
  alert: string;
  analyzing: string;
  classic: string;
  /** Sílaba de la risa: se repite un número variable de veces. */
  laugh: string;
  close: string;
  names: Record<AttackKind, string>;
  variants: Record<AttackKind, AttackVariant[]>;
  /** Línea que queda en la terminal; {kind} es el nombre del ataque. */
  after: string;
  /** Aviso breve en la terminal al pulsar F12, Ctrl+Shift+I o Ctrl+U. */
  devtools: string;
  /** Mensaje para quien abre la consola del navegador, debajo de la calavera. */
  console: string[];
}

export interface SiteContent {
  /** Título y descripción de la página para buscadores y redes sociales. */
  seo: { title: string; description: string; ogLocale: string };
  nav: { work: string; experience: string; contact: string; switchLang: string; skip: string };
  intro: {
    kicker: string;
    headline: string;
    lede: string;
    availability: string;
    photoAlt: string;
    cvLabel: string;
  };
  work: { title: string; cases: CaseStudy[]; alsoTitle: string; also: MinorWork[] };
  principles: { title: string; items: string[] };
  experience: {
    title: string;
    rows: ExperienceRow[];
    languagesTitle: string;
    languages: string;
  };
  contact: {
    title: string;
    text: string;
    email: string;
    location: string;
    links: Link[];
  };
  ide: IdeText;
  terminal: TerminalText;
  effects: EffectsText;
  attack: AttackText;
}
