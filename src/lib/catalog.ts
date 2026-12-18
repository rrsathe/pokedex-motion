import "server-only";

import pokedexRaw from "@/data/pokedex.json";
import typeChartRaw from "@/data/type-chart.json";
import type { PokemonEntry, PokemonListItem, TypeChart } from "@/types/pokedex";

const pokedex = pokedexRaw as unknown as PokemonEntry[];
const typeChart = typeChartRaw as TypeChart;

const byId = new Map<number, PokemonEntry>();
const bySlug = new Map<string, PokemonEntry>();
const listItems: PokemonListItem[] = [];

let maxId = 0;

for (const entry of pokedex) {
  byId.set(entry.id, entry);
  bySlug.set(entry.slug, entry);
  if (entry.id > maxId) maxId = entry.id;
  listItems.push({
    id: entry.id,
    slug: entry.slug,
    name: entry.name,
    generation: entry.generation,
    types: entry.types,
    heightMeters: entry.heightMeters,
    weightKg: entry.weightKg,
    weaknesses: entry.weaknesses,
    spriteUrl: entry.spriteUrl,
  });
}

export function getAllPokemonList(): PokemonListItem[] {
  return listItems;
}

export function getPokemonById(id: number): PokemonEntry | undefined {
  return byId.get(id);
}

export function getPokemonBySlug(slug: string): PokemonEntry | undefined {
  return bySlug.get(slug.toLowerCase());
}

export function getCatalogMaxId(): number {
  return maxId;
}

export function getTypeChart(): TypeChart {
  return typeChart;
}
