import { describe, expect, it } from "vitest";
import {
  calcLv100Hp,
  calcLv100Stat,
  formatCatchRate,
  formatDexNumber,
  formatHeight,
  formatWeight,
  getStatRows,
  getStatTotal,
} from "@/lib/stats";
import type { StatValues } from "@/types/pokedex";

describe("stats calculations", () => {
  it("computes exact Lv. 100 Min/Max and Total for Charmander (#004)", () => {
    const charmander: StatValues = {
      hp: 39,
      attack: 52,
      defense: 43,
      specialAttack: 60,
      specialDefense: 50,
      speed: 65,
    };

    expect(getStatTotal(charmander)).toBe(309);
    expect(calcLv100Hp(charmander.hp, 4)).toEqual({ min: 188, max: 282 });
    expect(calcLv100Stat(charmander.attack)).toEqual({ min: 98, max: 223 });
    expect(calcLv100Stat(charmander.defense)).toEqual({ min: 81, max: 203 });
    expect(calcLv100Stat(charmander.specialAttack)).toEqual({ min: 112, max: 240 });
    expect(calcLv100Stat(charmander.specialDefense)).toEqual({ min: 94, max: 218 });
    expect(calcLv100Stat(charmander.speed)).toEqual({ min: 121, max: 251 });

    const rows = getStatRows(charmander, 4);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({ label: "HP", base: 39, min: 188, max: 282 });
    expect(rows[5]).toMatchObject({ label: "Speed", base: 65, min: 121, max: 251 });
  });

  it("special-cases Shedinja (#292) HP to 1/1", () => {
    expect(calcLv100Hp(1, 292)).toEqual({ min: 1, max: 1 });
    expect(calcLv100Hp(1)).toEqual({ min: 1, max: 1 });
  });

  it("formats Bulbasaur (#001) height, weight, and catch rate", () => {
    expect(formatHeight(0.7)).toBe(`0.7m (2'04")`);
    expect(formatWeight(6.9)).toBe("6.9kg (15.2 lbs)");
    expect(formatCatchRate(45)).toEqual({
      percent: "5.9%",
      display: "45 (5.9% with PokéBall, full HP)",
    });
    expect(formatCatchRate(0)).toEqual({
      percent: "0.0%",
      display: "0 (0.0% with PokéBall, full HP)",
    });
  });

  it("formats National Pokédex numbers with 3-digit zero padding", () => {
    expect(formatDexNumber(1)).toBe("#001");
    expect(formatDexNumber(55)).toBe("#055");
    expect(formatDexNumber(1025)).toBe("#1025");
  });
});
