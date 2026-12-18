import { describe, expect, it } from "vitest";
import pokedexRaw from "@/data/pokedex.json";
import { flattenEvolutionEdges, isSingleStage } from "@/lib/evolution";
import type { EvolutionNode, PokemonEntry } from "@/types/pokedex";

const pokedex = pokedexRaw as unknown as PokemonEntry[];

describe("evolution chain flattening", () => {
  it("handles Bulbasaur (3-stage linear chain)", () => {
    const bulbasaur = pokedex.find((p) => p.id === 1)!;
    expect(isSingleStage(bulbasaur.evolutionChain)).toBe(false);
    const edges = flattenEvolutionEdges(bulbasaur.evolutionChain);
    expect(edges).toHaveLength(2);
    expect(edges[0].from.name).toBe("Bulbasaur");
    expect(edges[0].to.name).toBe("Ivysaur");
    expect(edges[1].from.name).toBe("Ivysaur");
    expect(edges[1].to.name).toBe("Venusaur");
  });

  it("handles Tauros (single-stage non-evolving)", () => {
    const tauros = pokedex.find((p) => p.id === 128)!;
    expect(isSingleStage(tauros.evolutionChain)).toBe(true);
    expect(flattenEvolutionEdges(tauros.evolutionChain)).toEqual([]);
  });

  it("handles Eevee (8-branch fan-out)", () => {
    const eevee = pokedex.find((p) => p.id === 133)!;
    const edges = flattenEvolutionEdges(eevee.evolutionChain);
    expect(edges).toHaveLength(8);
    expect(edges.every((e) => e.from.dexNumber === 133)).toBe(true);
  });

  it("guards against cyclic evolution nodes", () => {
    const a: EvolutionNode = {
      dexNumber: 9991,
      slug: "a",
      name: "A",
      spriteUrl: "",
      conditions: [],
      evolvesTo: [],
    };
    const b: EvolutionNode = {
      dexNumber: 9992,
      slug: "b",
      name: "B",
      spriteUrl: "",
      conditions: [{ label: "Lv. 20", trigger: "level-up" }],
      evolvesTo: [a],
    };
    a.evolvesTo.push(b);

    const edges = flattenEvolutionEdges(a);
    expect(edges).toHaveLength(2);
  });
});
