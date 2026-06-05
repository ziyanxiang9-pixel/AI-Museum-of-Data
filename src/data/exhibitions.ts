export type AmbientTint = "cool-blue" | "silver" | "violet" | "warm-white";
export type CardVisual = "network" | "swirl" | "nodes" | "aura";

export type ExhibitionSlug =
  | "hidden-connections"
  | "random-worlds"
  | "patterns-in-chaos"
  | "ai-curator";

export type Exhibition = {
  number: string;
  slug: ExhibitionSlug;
  href: string;
  title: string;
  description: string;
  pageSubtitle: string;
  curatorNotes: string;
  ambient: AmbientTint;
  visual: CardVisual;
  neon: string;
  spatial: string;
};

export const EXHIBITIONS: Exhibition[] = [
  {
    number: "01",
    slug: "hidden-connections",
    href: "/hidden-connections",
    title: "Hidden Connections",
    description: "Some relationships only emerge when visualized.",
    pageSubtitle: "Exploring relationships hidden inside data.",
    curatorNotes:
      "Networks of association often remain invisible until we render them. This gallery invites slow observation — tracing edges between entities that coexist in data but rarely meet in everyday view. What appears disconnected may only be waiting for the right lens.",
    ambient: "cool-blue",
    visual: "network",
    neon: "100, 165, 230",
    spatial:
      "lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:translate-y-0 lg:-translate-x-1",
  },
  {
    number: "02",
    slug: "random-worlds",
    href: "/random-worlds",
    title: "Random Worlds",
    description: "Randomness reveals order.",
    pageSubtitle: "Randomness reveals patterns beyond intuition.",
    curatorNotes:
      "Stochastic processes simulate worlds that never existed yet feel eerily familiar. Here, chance is not noise but a generative force — revealing how order can emerge from sequences we are unprepared to predict.",
    ambient: "silver",
    visual: "swirl",
    neon: "195, 200, 215",
    spatial:
      "lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:translate-y-10 lg:translate-x-2",
  },
  {
    number: "03",
    slug: "patterns-in-chaos",
    href: "/patterns-in-chaos",
    title: "Patterns in Chaos",
    description: "Structure hidden inside complexity.",
    pageSubtitle: "Structure emerging from complexity.",
    curatorNotes:
      "Complex systems resist simple summary. Through iterative visualization, recurring motifs surface from turbulence — suggesting that chaos and pattern are not opposites, but phases of the same phenomenon observed at different scales.",
    ambient: "violet",
    visual: "nodes",
    neon: "155, 145, 195",
    spatial:
      "lg:col-span-5 lg:col-start-2 lg:row-start-2 lg:-translate-y-4 lg:translate-x-3",
  },
  {
    number: "04",
    slug: "ai-curator",
    href: "/ai-curator",
    title: "AI Curator",
    description: "How machines interpret data.",
    pageSubtitle: "How artificial intelligence interprets visualized knowledge.",
    curatorNotes:
      "When machines curate, they do not merely sort — they propose interpretations. This gallery examines how algorithmic systems frame, emphasize, and silence aspects of data, asking what it means for knowledge to be mediated by artificial perception.",
    ambient: "warm-white",
    visual: "aura",
    neon: "220, 225, 235",
    spatial:
      "lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:translate-y-6 lg:-translate-x-2",
  },
];

export function getExhibitionBySlug(slug: string): Exhibition | undefined {
  return EXHIBITIONS.find((e) => e.slug === slug);
}

export function getAdjacentExhibitions(slug: ExhibitionSlug) {
  const index = EXHIBITIONS.findIndex((e) => e.slug === slug);
  const prev = index > 0 ? EXHIBITIONS[index - 1] : null;
  const next = index < EXHIBITIONS.length - 1 ? EXHIBITIONS[index + 1] : null;
  return { prev, next };
}
