/** Shape of a locale dictionary: every string the site renders, plus its content. */

import type { Locale } from "./config";

export type CaseStudyImage = {
  src: string;
  alt: string;
  /** CSS aspect-ratio value, e.g. "16/9" */
  aspect: string;
};

export type CaseStudy = {
  tagline: string;
  role: string;
  client: string;
  timeline: string;
  hero: CaseStudyImage;
  overview: string[];
  /**
   * Optional narrative paragraph about what the author personally did on the
   * project. Rendered under its own labelled row ("Il mio ruolo" / "My role")
   * when present, so the "what the project is" and "what I did" halves stay
   * distinct instead of stacking inside Overview.
   */
  myRole?: string;
  challenge: { intro: string; constraints: string[] };
  /**
   * Optional areas the project is meant to be remembered for (e.g. SEO, GEO,
   * design, the client relationship). Rendered as their own section between
   * the challenge and the process when present.
   */
  focus?: { label: string; title: string; body: string; points: string[] }[];
  process: { title: string; body: string; image: CaseStudyImage }[];
  decisions: { title: string; why: string; tradeoff: string }[];
  results: { value: string; label: string }[];
  gallery: CaseStudyImage[];
  learnings: string[];
};

export type Repository = {
  url: string;
  /** Which part of the project it holds, when there is more than one: "Frontend". */
  label?: string;
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  description: string;
  tech: string[];
  image: string;
  /** "#" marks a link still to be filled in: it is never rendered. */
  links: { live?: string; repos?: Repository[]; design?: string };
  color: string;
  caseStudy?: CaseStudy;
};

export type Service = {
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
};

export type Experience = {
  role: string;
  company: string;
  location?: string;
  period: string;
  /**
   * When the role started and, if it is over, ended: "YYYY-MM", or "YYYY" when
   * only the year is known. Drives the timeline on the About page; a role
   * without `end` is still ongoing.
   */
  start: string;
  end?: string;
  tech: string[];
  bullets: string[];
};

export const contactSubjects = [
  "website",
  "webapp",
  "ecommerce",
  "ai",
  "job",
  "other",
] as const;

export type ContactSubject = (typeof contactSubjects)[number];

/**
 * A line of display type. `soft` marks the word that melts into focus, `mark`
 * the phrase that gets a brush stroke under it.
 */
export type Line = string | (string | { soft: string } | { mark: string })[];

type Fact = { value: string; label: string };

/** A full-width title and the font size, in vw, at which it spans the page. */
type WideTitle = { title: string; fit: number };

export type ProjectBrief = { kind: string; year: string };

export type StoryCard = { text: string; items: string[] };

export type CaseBrief = ProjectBrief & {
  /** Font size, in vw, at which the project's name spans the page. */
  fit: number;
  lead: string;
  challenge: string;
  steps: { title: string; text: string; alt: string }[];
  number: { value: string; text: string };
  /** Short names for `caseStudy.decisions`, in the same order. */
  decisions: string[];
  /** The cards that sum up the long version. */
  story: Record<
    "overview" | "challenge" | "process" | "results" | "lessons",
    StoryCard
  > & {
    tools: {
      text: string;
      groups: { label: string; names: string; use: string }[];
    };
    /** Words that scroll by in the challenge's card. */
    words: string[];
  };
};

export type Job = {
  company: string;
  role: string;
  period: string;
  text: string;
  stack: string;
  /** The case study about it, if there is one. */
  project?: string;
};

export type UiCopy = {
  home: {
    title: string[];
    /** The last word of the title, then the ones handwritten over it in turn. */
    words: string[];
    who: string[];
    latest: string;
    galleryLabel: string;
    view: string;
    place: string;
    studio: Line[];
    studioNote: string;
    studioCta: string;
    facts: Fact[];
    servicesTitle: Line[];
    servicesNote: string;
    servicesLabel: string;
    servicesList: string;
    servicesCta: string;
    services: { title: string; text: string; items: string[] }[];
    aiVerbs: string[];
    pathTitle: Line[];
    pathNote: string;
    pathLabel: string;
  };
  jobs: Job[];
  menu: {
    home: string;
    label: string;
    role: string;
    place: string;
    email: string;
    social: string;
    status: string;
    statusValue: string;
    language: string;
  };
  /** Labels in the panel with a job's full story. */
  jobPanel: Record<
    "role" | "period" | "company" | "place" | "work" | "tools" | "project",
    string
  >;
  footer: {
    title: string[];
    cta: string;
    label: string;
    path: string;
    mail: string;
    big: string;
    bigFit: number;
    bigLabel: string;
    top: string;
  };
  projects: WideTitle & { intro: string; listLabel: string };
  case: {
    back: string;
    role: string;
    period: string;
    client: string;
    stack: string;
    visit: string;
    choices: Line[];
    detail: Line[];
    detailLabel: string;
    /** Over the list in each card of the long version. */
    inShort: string;
    read: string;
    close: string;
    tools: string;
    lessons: string;
    next: string;
  };
  briefs: Record<string, ProjectBrief | CaseBrief>;
  about: WideTitle & {
    intro: string;
    bio: string;
    facts: Fact[];
    cv: Record<Locale, string>;
    toolsTitle: Line[];
    tools: { label: string; items: string[] }[];
    worked: string;
    studied: string;
    education: { period: string; title: string; kind: string; place: string }[];
  };
  contact: {
    title: string[];
    reply: string;
    mail: string;
    copy: string;
    copied: string;
    copyFailed: string;
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    subject: string;
    message: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    errors: { name: string; email: string; message: string; send: string };
    /** "{name}" is replaced with the sender's name. */
    thanks: string;
    thanksNote: string;
    again: string;
  };
  notFound: { text: string; home: string; projects: string };
};

export type Dictionary = {
  /** Accessible name of the link to the CV in each language, e.g. "CV in English (PDF)". */
  cvLinkLabel: Record<Locale, string>;

  meta: {
    title: string;
    description: string;
    keywords: string[];
    projectsTitle: string;
    projectsDescription: string;
    contactTitle: string;
    contactDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    /** Suffix appended to a case study title, e.g. "— Case study · Luisa Cerin Ogbeiwi" */
    caseStudySuffix: string;
    notFoundTitle: string;
  };

  nav: {
    projects: string;
    about: string;
    services: string;
    contact: string;
  };

  header: {
    getInTouch: string;
    menu: string;
    close: string;
    openMenu: string;
    closeMenu: string;
    switchLanguage: string;
  };

  hero: {
    line1: string;
    line2: string;
    based: string;
    availability: string;
    blurb: string;
  };

  services: {
    label: string;
    title: string;
    items: Service[];
  };

  skills: {
    label: string;
    title: string;
    /** Category name -> the technologies under it. Category names are display strings. */
    groups: Record<string, string[]>;
  };

  /** The full bio with its facts, for the structured data and /llms.txt. */
  about: {
    bio: string;
    facts: {
      location: string;
      locationValue: string;
      university: string;
      universityValue: string;
      languages: string;
      languagesValue: string;
      status: string;
      statusValue: string;
      cv: string;
    };
  };

  experience: {
    label: string;
    title: string;
    items: Experience[];
  };

  contactSubjects: Record<ContactSubject, string>;

  caseStudy: {
    myRole: string;
    overview: string;
    challenge: string;
    focus: string;
    process: string;
    decisions: string;
    tradeoff: string;
    results: string;
    gallery: string;
    learnings: string;
  };

  projects: Project[];

  /** The short copy of the interface, in its own file per language. */
  ui: UiCopy;
};
