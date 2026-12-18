import {
  POKEMON_TYPES,
  type PokemonListItem,
  type PokemonType,
} from "@/types/pokedex";

export type HeightBucket = "short" | "medium" | "tall";
export type WeightBucket = "light" | "medium" | "heavy";
export type SortMode = "id-asc" | "id-desc" | "name-asc" | "name-desc";

export interface FilterState {
  q: string;
  gen: number | null;
  types: PokemonType[];
  weaknesses: PokemonType[];
  heights: HeightBucket[];
  weights: WeightBucket[];
  minId: number;
  maxId: number;
  sort: SortMode;
}

const VALID_TYPES = new Set<string>(POKEMON_TYPES);
const VALID_HEIGHTS = new Set<string>(["short", "medium", "tall"]);
const VALID_WEIGHTS = new Set<string>(["light", "medium", "heavy"]);
const VALID_SORTS = new Set<string>(["id-asc", "id-desc", "name-asc", "name-desc"]);

export function getHeightBucket(heightMeters: number): HeightBucket {
  if (heightMeters < 1.0) return "short";
  if (heightMeters <= 2.0) return "medium";
  return "tall";
}

export function getWeightBucket(weightKg: number): WeightBucket {
  if (weightKg < 20.0) return "light";
  if (weightKg <= 100.0) return "medium";
  return "heavy";
}

export function createDefaultFilterState(catalogMaxId: number): FilterState {
  const safeMax = Math.max(1, catalogMaxId);
  return {
    q: "",
    gen: null,
    types: [],
    weaknesses: [],
    heights: [],
    weights: [],
    minId: 1,
    maxId: safeMax,
    sort: "id-asc",
  };
}

type SearchParamRecord = Record<string, string | string[] | undefined>;

function readParam(
  input: URLSearchParams | SearchParamRecord,
  key: string
): string | undefined {
  if (input instanceof URLSearchParams) {
    return input.get(key) ?? undefined;
  }
  const value = input[key];
  return Array.isArray(value) ? value[0] : value;
}

function parseList<T extends string>(
  raw: string | undefined,
  allowed: Set<string>
): T[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: T[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim().toLowerCase();
    if (allowed.has(trimmed) && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed as T);
    }
  }
  return out;
}

function clampInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  if (!raw || !/^-?\d+$/.test(raw.trim())) return fallback;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function parseFilterParams(
  input: URLSearchParams | SearchParamRecord,
  catalogMaxId: number
): FilterState {
  const safeMax = Math.max(1, catalogMaxId);
  const q = (readParam(input, "q") ?? "").trim();

  const genRaw = readParam(input, "gen");
  let gen: number | null = null;
  if (genRaw && /^\d+$/.test(genRaw.trim())) {
    const parsedGen = Number.parseInt(genRaw.trim(), 10);
    if (parsedGen >= 1 && parsedGen <= 9) {
      gen = parsedGen;
    }
  }

  const types = parseList<PokemonType>(readParam(input, "types"), VALID_TYPES);
  const weaknesses = parseList<PokemonType>(
    readParam(input, "weaknesses"),
    VALID_TYPES
  );
  const heights = parseList<HeightBucket>(
    readParam(input, "heights"),
    VALID_HEIGHTS
  );
  const weights = parseList<WeightBucket>(
    readParam(input, "weights"),
    VALID_WEIGHTS
  );

  let minId = clampInt(readParam(input, "minId"), 1, 1, safeMax);
  let maxId = clampInt(readParam(input, "maxId"), safeMax, 1, safeMax);
  if (minId > maxId) {
    [minId, maxId] = [maxId, minId];
  }

  const sortRaw = readParam(input, "sort")?.trim() ?? "";
  const sort: SortMode = VALID_SORTS.has(sortRaw)
    ? (sortRaw as SortMode)
    : "id-asc";

  return {
    q,
    gen,
    types,
    weaknesses,
    heights,
    weights,
    minId,
    maxId,
    sort,
  };
}

export function serializeFilterParams(
  state: FilterState,
  catalogMaxId: number
): URLSearchParams {
  const params = new URLSearchParams();
  const safeMax = Math.max(1, catalogMaxId);

  if (state.q.trim()) params.set("q", state.q.trim());
  if (state.gen !== null) params.set("gen", String(state.gen));
  if (state.types.length > 0) params.set("types", state.types.join(","));
  if (state.weaknesses.length > 0) {
    params.set("weaknesses", state.weaknesses.join(","));
  }
  if (state.heights.length > 0) params.set("heights", state.heights.join(","));
  if (state.weights.length > 0) params.set("weights", state.weights.join(","));
  if (state.minId > 1) params.set("minId", String(state.minId));
  if (state.maxId < safeMax) params.set("maxId", String(state.maxId));
  if (state.sort !== "id-asc") params.set("sort", state.sort);

  return params;
}

function matchesQuery(item: PokemonListItem, query: string): boolean {
  if (!query) return true;
  const lowered = query.toLowerCase();
  if (item.name.toLowerCase().includes(lowered)) return true;

  const numericMatch = query.match(/^#?(\d+)$/);
  if (numericMatch) {
    const rawDigits = numericMatch[1];
    const parsed = Number.parseInt(rawDigits, 10);
    if (rawDigits.startsWith("0")) {
      return (
        item.id === parsed ||
        String(item.id).padStart(3, "0").includes(rawDigits)
      );
    }
    return item.id === parsed || String(item.id).includes(String(parsed));
  }

  return false;
}

export function applyFiltersAndSort(
  items: readonly PokemonListItem[],
  state: FilterState
): PokemonListItem[] {
  const filtered = items.filter((item) => {
    if (!matchesQuery(item, state.q)) return false;
    if (state.gen !== null && item.generation !== state.gen) return false;
    if (item.id < state.minId || item.id > state.maxId) return false;

    // Within-facet AND for types: Pokémon must possess all selected types
    if (
      state.types.length > 0 &&
      !state.types.every((t) => item.types.includes(t))
    ) {
      return false;
    }

    // Within-facet OR for weaknesses: Pokémon must be weak (>1x) to at least one selected type
    if (
      state.weaknesses.length > 0 &&
      !state.weaknesses.some((w) => item.weaknesses.includes(w))
    ) {
      return false;
    }

    // Within-facet OR for height buckets
    if (
      state.heights.length > 0 &&
      !state.heights.includes(getHeightBucket(item.heightMeters))
    ) {
      return false;
    }

    // Within-facet OR for weight buckets
    if (
      state.weights.length > 0 &&
      !state.weights.includes(getWeightBucket(item.weightKg))
    ) {
      return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    switch (state.sort) {
      case "id-desc":
        return b.id - a.id;
      case "name-asc": {
        const cmp = a.name.localeCompare(b.name, "en", { sensitivity: "base" });
        return cmp !== 0 ? cmp : a.id - b.id;
      }
      case "name-desc": {
        const cmp = b.name.localeCompare(a.name, "en", { sensitivity: "base" });
        return cmp !== 0 ? cmp : a.id - b.id;
      }
      case "id-asc":
      default:
        return a.id - b.id;
    }
  });

  return filtered;
}

export function countActiveFilters(
  state: FilterState,
  catalogMaxId: number
): number {
  const safeMax = Math.max(1, catalogMaxId);
  let count = 0;
  if (state.gen !== null) count += 1;
  count += state.types.length;
  count += state.weaknesses.length;
  count += state.heights.length;
  count += state.weights.length;
  if (state.minId > 1 || state.maxId < safeMax) count += 1;
  return count;
}
