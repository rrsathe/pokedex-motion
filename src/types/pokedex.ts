export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

export interface StatValues {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

export interface EvolutionDetailLabel {
  label: string;
  trigger: string;
}

export interface EvolutionNode {
  dexNumber: number;
  slug: string;
  name: string;
  spriteUrl: string;
  conditions: EvolutionDetailLabel[];
  evolvesTo: EvolutionNode[];
}

export interface PokemonEntry {
  id: number;
  slug: string;
  name: string;
  generation: number;
  types: [PokemonType] | [PokemonType, PokemonType];
  heightMeters: number;
  weightKg: number;
  genus: string;
  flavorText: string;
  abilities: { name: string; isHidden: boolean; slot: number }[];
  training: {
    evYield: string;
    catchRate: number;
    baseFriendship: number | null;
    baseExp: number | null;
    growthRate: string;
  };
  baseStats: StatValues;
  weaknesses: PokemonType[];
  spriteUrl: string;
  evolutionChainId: number;
  evolutionChain: EvolutionNode;
}

export interface PokemonListItem {
  id: number;
  slug: string;
  name: string;
  generation: number;
  types: [PokemonType] | [PokemonType, PokemonType];
  heightMeters: number;
  weightKg: number;
  weaknesses: PokemonType[];
  spriteUrl: string;
}

export type TypeChart = Record<PokemonType, Record<PokemonType, number>>;
