import { POKEMON_TYPES, type PokemonType, type TypeChart } from "@/types/pokedex";

export function getDefenseMultipliers(
  types: readonly PokemonType[],
  chart: TypeChart
): Record<PokemonType, number> {
  const result = {} as Record<PokemonType, number>;

  for (const atk of POKEMON_TYPES) {
    let multiplier = 1;
    for (const def of types) {
      const factor = chart[atk][def];
      if (factor === 0) {
        multiplier = 0;
        break;
      }
      multiplier *= factor;
    }
    result[atk] = multiplier;
  }

  return result;
}

export function getWeaknesses(
  types: readonly PokemonType[],
  chart: TypeChart
): PokemonType[] {
  const multipliers = getDefenseMultipliers(types, chart);
  return POKEMON_TYPES.filter((atk) => multipliers[atk] > 1);
}

export function formatMultiplier(multiplier: number): string {
  if (multiplier === 0) return "0";
  if (multiplier === 0.25) return "¼";
  if (multiplier === 0.5) return "½";
  if (multiplier === 1) return "";
  return String(multiplier);
}
