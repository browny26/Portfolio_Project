import type { UiCopy, CaseBrief, ProjectBrief } from "@/i18n/types";

const home = (name: string) => `/imgs/home/${name}.webp`;

/** The picture each project is known by, in lists and links. */
export const projectImage: Record<string, string> = {
  newmann: home("newmann-laptop"),
  sacith: home("sacith-hero"),
  "sacith-lab": home("sacith-lab-laptop"),
  atlas: home("atlas-laptop"),
  novavice: home("novavice"),
  awwwards: home("awwwards"),
};

/** The case studies' opening picture, then one per step of the story. */
export const caseMedia: Record<string, { cover: string; steps: string[] }> = {
  newmann: {
    cover: home("newmann-hero"),
    steps: [
      home("newmann-draft"),
      home("newmann-chat"),
      home("newmann-labels"),
    ],
  },
  sacith: {
    cover: home("sacith-hero"),
    steps: [
      home("sacith-catalog"),
      home("sacith-design"),
      home("sacith-mobile"),
    ],
  },
  "sacith-lab": {
    cover: home("sacith-lab-laptop"),
    steps: [
      home("sacith-lab-phones"),
      home("sacith-lab-laptop"),
      home("sacith-lab-tablet"),
    ],
  },
  atlas: {
    cover: home("atlas-laptop"),
    steps: [
      home("atlas-pages"),
      home("atlas-adventure"),
      home("atlas-generator"),
    ],
  },
};

/** The gallery on the home page. Items without a slug lead to the project list. */
export const gallery: { image: string; name: string; slug?: string }[] = [
  { image: home("newmann-laptop"), name: "Newmann", slug: "newmann" },
  { image: home("sacith-design"), name: "Sacith", slug: "sacith" },
  { image: home("atlas-laptop"), name: "Atlas", slug: "atlas" },
  { image: home("novavice"), name: "NovaVice" },
  { image: home("sacith-lab-laptop"), name: "Sacith Lab", slug: "sacith-lab" },
  { image: home("monster"), name: "Monster" },
  { image: home("sacith-mobile"), name: "Sacith", slug: "sacith" },
  { image: home("atlas-services"), name: "Atlas", slug: "atlas" },
  { image: home("awwwards"), name: "Awwwards" },
  { image: home("mountains"), name: "Mountains" },
];

export const serviceMedia = {
  column: ["newmann-dashboard", "sacith-catalog", "atlas-adventure"].map(home),
  rows: [
    ["sacith-design", "sacith-lab-phones", "novavice"].map(home),
    ["atlas-pages", "sacith-mobile", "atlas-generator"].map(home),
  ],
};

export const caseBrief = (ui: UiCopy, slug: string): CaseBrief | undefined => {
  const brief: ProjectBrief | CaseBrief | undefined = ui.briefs[slug];
  return brief && "lead" in brief ? brief : undefined;
};
