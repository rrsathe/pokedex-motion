export interface GenerationMeta {
  number: number;
  roman: string;
  label: string;
  region: string;
  startId: number;
  endId: number;
  starters: [number, number, number];
}

export const GENERATIONS: readonly GenerationMeta[] = [
  {
    number: 1,
    roman: "I",
    label: "Generation I",
    region: "Kanto",
    startId: 1,
    endId: 151,
    starters: [1, 4, 7],
  },
  {
    number: 2,
    roman: "II",
    label: "Generation II",
    region: "Johto",
    startId: 152,
    endId: 251,
    starters: [152, 155, 158],
  },
  {
    number: 3,
    roman: "III",
    label: "Generation III",
    region: "Hoenn",
    startId: 252,
    endId: 386,
    starters: [252, 255, 258],
  },
  {
    number: 4,
    roman: "IV",
    label: "Generation IV",
    region: "Sinnoh",
    startId: 387,
    endId: 493,
    starters: [387, 390, 393],
  },
  {
    number: 5,
    roman: "V",
    label: "Generation V",
    region: "Unova",
    startId: 494,
    endId: 649,
    starters: [495, 498, 501],
  },
  {
    number: 6,
    roman: "VI",
    label: "Generation VI",
    region: "Kalos",
    startId: 650,
    endId: 721,
    starters: [650, 653, 656],
  },
  {
    number: 7,
    roman: "VII",
    label: "Generation VII",
    region: "Alola",
    startId: 722,
    endId: 809,
    starters: [722, 725, 728],
  },
  {
    number: 8,
    roman: "VIII",
    label: "Generation VIII",
    region: "Galar & Hisui",
    startId: 810,
    endId: 905,
    starters: [810, 813, 816],
  },
  {
    number: 9,
    roman: "IX",
    label: "Generation IX",
    region: "Paldea",
    startId: 906,
    endId: 1025,
    starters: [906, 909, 912],
  },
] as const;

export function getGenerationMeta(gen: number): GenerationMeta | undefined {
  return GENERATIONS.find((g) => g.number === gen);
}
