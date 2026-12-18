import { describe, expect, it } from "vitest";
import {
  applyFiltersAndSort,
  countActiveFilters,
  createDefaultFilterState,
  parseFilterParams,
  serializeFilterParams,
} from "@/lib/filter";
import type { PokemonListItem } from "@/types/pokedex";

const FIXTURES: PokemonListItem[] = [
  {
    id: 1,
    slug: "bulbasaur",
    name: "Bulbasaur",
    generation: 1,
    types: ["grass", "poison"],
    heightMeters: 0.7,
    weightKg: 6.9,
    weaknesses: ["fire", "ice", "flying", "psychic"],
    spriteUrl: "https://example.com/1.png",
  },
  {
    id: 4,
    slug: "charmander",
    name: "Charmander",
    generation: 1,
    types: ["fire"],
    heightMeters: 0.6,
    weightKg: 8.5,
    weaknesses: ["water", "ground", "rock"],
    spriteUrl: "https://example.com/4.png",
  },
  {
    id: 6,
    slug: "charizard",
    name: "Charizard",
    generation: 1,
    types: ["fire", "flying"],
    heightMeters: 1.7,
    weightKg: 90.5,
    weaknesses: ["water", "electric", "rock"],
    spriteUrl: "https://example.com/6.png",
  },
  {
    id: 143,
    slug: "snorlax",
    name: "Snorlax",
    generation: 1,
    types: ["normal"],
    heightMeters: 2.1,
    weightKg: 460.0,
    weaknesses: ["fighting"],
    spriteUrl: "https://example.com/143.png",
  },
  {
    id: 152,
    slug: "chikorita",
    name: "Chikorita",
    generation: 2,
    types: ["grass"],
    heightMeters: 0.9,
    weightKg: 6.4,
    weaknesses: ["fire", "ice", "poison", "flying", "bug"],
    spriteUrl: "https://example.com/152.png",
  },
];

describe("filter and sort logic", () => {
  it("matches Charmander via #4, 004, 4, and char", () => {
    for (const q of ["#4", "004", "4", "char"]) {
      const state = { ...createDefaultFilterState(1025), q };
      const res = applyFiltersAndSort(FIXTURES, state);
      expect(res.some((p) => p.id === 4)).toBe(true);
    }
  });

  it("normalizes malformed query params safely without throwing", () => {
    const state = parseFilterParams(
      new URLSearchParams(
        "gen=99&minId=999&maxId=10&sort=bogus&types=invalid,fire&heights=giant"
      ),
      151
    );
    expect(state.gen).toBeNull();
    expect(state.minId).toBe(10);
    expect(state.maxId).toBe(151);
    expect(state.sort).toBe("id-asc");
    expect(state.types).toEqual(["fire"]);
    expect(state.heights).toEqual([]);
  });

  it("applies OR logic within height and weight buckets", () => {
    const state = {
      ...createDefaultFilterState(1025),
      heights: ["short" as const, "tall" as const],
    };
    const res = applyFiltersAndSort(FIXTURES, state);
    const ids = res.map((p) => p.id);
    expect(ids).toContain(1);
    expect(ids).toContain(143);
    expect(ids).not.toContain(6); // Charizard is medium (1.7m)
  });

  it("applies AND within types and OR within weaknesses", () => {
    const typeAnd = {
      ...createDefaultFilterState(1025),
      types: ["fire" as const, "flying" as const],
    };
    expect(applyFiltersAndSort(FIXTURES, typeAnd).map((p) => p.id)).toEqual([6]);

    const weakOr = {
      ...createDefaultFilterState(1025),
      weaknesses: ["fighting" as const, "electric" as const],
    };
    expect(applyFiltersAndSort(FIXTURES, weakOr).map((p) => p.id)).toEqual([
      6, 143,
    ]);
  });

  it("sorts deterministically across all 4 modes and counts active filters", () => {
    const base = createDefaultFilterState(1025);
    expect(
      applyFiltersAndSort(FIXTURES, { ...base, sort: "id-desc" }).map(
        (p) => p.id
      )
    ).toEqual([152, 143, 6, 4, 1]);

    expect(
      applyFiltersAndSort(FIXTURES, { ...base, sort: "name-asc" }).map(
        (p) => p.name
      )
    ).toEqual(["Bulbasaur", "Charizard", "Charmander", "Chikorita", "Snorlax"]);

    expect(
      applyFiltersAndSort(FIXTURES, { ...base, sort: "name-desc" }).map(
        (p) => p.name
      )
    ).toEqual(["Snorlax", "Chikorita", "Charmander", "Charizard", "Bulbasaur"]);

    const filtered = {
      ...base,
      q: "char",
      sort: "name-asc" as const,
      gen: 1,
      types: ["fire" as const],
      minId: 2,
      maxId: 100,
    };
    expect(countActiveFilters(filtered, 1025)).toBe(3);

    const roundTrip = parseFilterParams(
      serializeFilterParams(filtered, 1025),
      1025
    );
    expect(roundTrip).toEqual(filtered);
  });
});
