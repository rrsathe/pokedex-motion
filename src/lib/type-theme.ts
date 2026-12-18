import type { PokemonType } from "@/types/pokedex";

export interface TypeTheme {
  label: string;
  cardBg: string;
  badgeBg: string;
  shadowColor: string;
}

export const TYPE_THEME: Record<PokemonType, TypeTheme> = {
  normal: {
    label: "Normal",
    cardBg: "#B5B9C4",
    badgeBg: "#8A8D91",
    shadowColor: "rgba(181, 185, 196, 0.45)",
  },
  fire: {
    label: "Fire",
    cardBg: "#FFA756",
    badgeBg: "#FD7D24",
    shadowColor: "rgba(255, 167, 86, 0.45)",
  },
  water: {
    label: "Water",
    cardBg: "#58ABF6",
    badgeBg: "#4A90DA",
    shadowColor: "rgba(88, 171, 246, 0.45)",
  },
  electric: {
    label: "Electric",
    cardBg: "#F2CB55",
    badgeBg: "#D9A71A",
    shadowColor: "rgba(242, 203, 85, 0.45)",
  },
  grass: {
    label: "Grass",
    cardBg: "#8BBE8A",
    badgeBg: "#62B957",
    shadowColor: "rgba(139, 190, 138, 0.45)",
  },
  ice: {
    label: "Ice",
    cardBg: "#91D8DF",
    badgeBg: "#4FA9A0",
    shadowColor: "rgba(145, 216, 223, 0.45)",
  },
  fighting: {
    label: "Fighting",
    cardBg: "#EB4971",
    badgeBg: "#D04164",
    shadowColor: "rgba(235, 73, 113, 0.45)",
  },
  poison: {
    label: "Poison",
    cardBg: "#9F6E97",
    badgeBg: "#A552CC",
    shadowColor: "rgba(159, 110, 151, 0.45)",
  },
  ground: {
    label: "Ground",
    cardBg: "#F78551",
    badgeBg: "#C86D3A",
    shadowColor: "rgba(247, 133, 81, 0.45)",
  },
  flying: {
    label: "Flying",
    cardBg: "#83A2E3",
    badgeBg: "#748FC9",
    shadowColor: "rgba(131, 162, 227, 0.45)",
  },
  psychic: {
    label: "Psychic",
    cardBg: "#FF6568",
    badgeBg: "#EA5D60",
    shadowColor: "rgba(255, 101, 104, 0.45)",
  },
  bug: {
    label: "Bug",
    cardBg: "#8BD674",
    badgeBg: "#7EA628",
    shadowColor: "rgba(139, 214, 116, 0.45)",
  },
  rock: {
    label: "Rock",
    cardBg: "#D4C294",
    badgeBg: "#A89C6D",
    shadowColor: "rgba(212, 194, 148, 0.45)",
  },
  ghost: {
    label: "Ghost",
    cardBg: "#8571BE",
    badgeBg: "#556AAE",
    shadowColor: "rgba(133, 113, 190, 0.45)",
  },
  dragon: {
    label: "Dragon",
    cardBg: "#7383B9",
    badgeBg: "#0F6AC0",
    shadowColor: "rgba(115, 131, 185, 0.45)",
  },
  dark: {
    label: "Dark",
    cardBg: "#6F6E78",
    badgeBg: "#58575F",
    shadowColor: "rgba(111, 110, 120, 0.45)",
  },
  steel: {
    label: "Steel",
    cardBg: "#4C91B2",
    badgeBg: "#417D9A",
    shadowColor: "rgba(76, 145, 178, 0.45)",
  },
  fairy: {
    label: "Fairy",
    cardBg: "#EBA8C3",
    badgeBg: "#D66FB9",
    shadowColor: "rgba(235, 168, 195, 0.45)",
  },
};
