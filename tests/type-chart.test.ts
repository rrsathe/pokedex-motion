import { describe, expect, it } from "vitest";
import typeChartRaw from "@/data/type-chart.json";
import {
  formatMultiplier,
  getDefenseMultipliers,
  getWeaknesses,
} from "@/lib/type-chart";
import type { TypeChart } from "@/types/pokedex";

const chart = typeChartRaw as TypeChart;

describe("type-chart calculations", () => {
  it("computes single-type multipliers for Charmander (fire)", () => {
    const mult = getDefenseMultipliers(["fire"], chart);
    expect(mult.bug).toBe(0.5);
    expect(mult.steel).toBe(0.5);
    expect(mult.fire).toBe(0.5);
    expect(mult.grass).toBe(0.5);
    expect(mult.ice).toBe(0.5);
    expect(mult.fairy).toBe(0.5);
    expect(mult.ground).toBe(2);
    expect(mult.rock).toBe(2);
    expect(mult.water).toBe(2);
    expect(mult.normal).toBe(1);
    expect(getWeaknesses(["fire"], chart)).toEqual(["water", "ground", "rock"]);
  });

  it("computes 4x, 0.25x, and 0x multipliers for Charizard (fire/flying)", () => {
    const mult = getDefenseMultipliers(["fire", "flying"], chart);
    expect(mult.rock).toBe(4);
    expect(mult.ground).toBe(0);
    expect(mult.grass).toBe(0.25);
    expect(mult.bug).toBe(0.25);
    expect(mult.water).toBe(2);
    expect(mult.electric).toBe(2);
  });

  it("keeps dual-type immunities at 0 regardless of secondary type weakness", () => {
    const gengar = getDefenseMultipliers(["ghost", "poison"], chart);
    expect(gengar.normal).toBe(0);
    expect(gengar.fighting).toBe(0);
    expect(gengar.ground).toBe(2);
  });

  it("formats multipliers concisely for display", () => {
    expect(formatMultiplier(0)).toBe("0");
    expect(formatMultiplier(0.25)).toBe("¼");
    expect(formatMultiplier(0.5)).toBe("½");
    expect(formatMultiplier(1)).toBe("");
    expect(formatMultiplier(2)).toBe("2");
    expect(formatMultiplier(4)).toBe("4");
  });
});
