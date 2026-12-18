import type { StatValues } from "@/types/pokedex";

export interface StatRow {
  key: keyof StatValues;
  label: string;
  base: number;
  min: number;
  max: number;
  barPercent: number;
}

export function calcLv100Hp(
  baseHp: number,
  id?: number
): { min: number; max: number } {
  if (baseHp === 1 || id === 292) {
    return { min: 1, max: 1 };
  }
  const min = Math.floor(((2 * baseHp + 0 + Math.floor(0 / 4)) * 100) / 100) + 110;
  const max =
    Math.floor(((2 * baseHp + 31 + Math.floor(252 / 4)) * 100) / 100) + 110;
  return { min, max };
}

export function calcLv100Stat(base: number): { min: number; max: number } {
  const min = Math.floor((Math.floor(((2 * base + 0 + 0) * 100) / 100) + 5) * 0.9);
  const max = Math.floor(
    (Math.floor(((2 * base + 31 + 63) * 100) / 100) + 5) * 1.1
  );
  return { min, max };
}

export function getStatTotal(stats: StatValues): number {
  return (
    stats.hp +
    stats.attack +
    stats.defense +
    stats.specialAttack +
    stats.specialDefense +
    stats.speed
  );
}

export function getStatRows(stats: StatValues, id?: number): StatRow[] {
  const hpRange = calcLv100Hp(stats.hp, id);
  const defs: { key: keyof StatValues; label: string; isHp?: boolean }[] = [
    { key: "hp", label: "HP", isHp: true },
    { key: "attack", label: "Attack" },
    { key: "defense", label: "Defense" },
    { key: "specialAttack", label: "Sp. Atk" },
    { key: "specialDefense", label: "Sp. Def" },
    { key: "speed", label: "Speed" },
  ];

  return defs.map(({ key, label, isHp }) => {
    const base = stats[key];
    const range = isHp ? hpRange : calcLv100Stat(base);
    return {
      key,
      label,
      base,
      min: range.min,
      max: range.max,
      barPercent: Math.min(100, Math.round((base / 180) * 1000) / 10),
    };
  });
}

export function formatHeight(heightMeters: number): string {
  const totalInches = Math.round(heightMeters * 39.3700787);
  const feet = Math.floor(totalInches / 12);
  const inches = String(totalInches % 12).padStart(2, "0");
  return `${heightMeters.toFixed(1)}m (${feet}'${inches}")`;
}

export function formatWeight(weightKg: number): string {
  const lbs = (weightKg * 2.20462262).toFixed(1);
  return `${weightKg.toFixed(1)}kg (${lbs} lbs)`;
}

export function formatCatchRate(catchRate: number): {
  percent: string;
  display: string;
} {
  // Uses the simplified classic Pokédex display ratio (a / 255 with a = catchRate / 3)
  // rather than the Gen V+ shake-check probability.
  const pct = catchRate <= 0 ? 0 : ((catchRate / 3) / 255) * 100;
  const percent = `${pct.toFixed(1)}%`;
  return {
    percent,
    display: `${catchRate} (${percent} with PokéBall, full HP)`,
  };
}

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}
