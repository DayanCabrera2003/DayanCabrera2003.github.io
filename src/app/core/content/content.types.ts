// Tipos del contenido del sitio. El contenido vive como datos tipados por idioma
// (content.en.ts, content.es.ts) en lugar de claves sueltas de traducción, porque
// las secciones son listas (casos, experiencia) y así cada idioma se edita como un
// documento completo, sin perder la correspondencia entre ambos.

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
  title: string;
  year: string;
  text: string;
}

export interface ExperienceRow {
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
  status: { dayan: string; online: string; asleep: string; ask: string; askSoon: string; site: string; siteValue: string };
  privacy: string[];
  forget: string;
  ask: { usage: string; soon: string };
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
}
