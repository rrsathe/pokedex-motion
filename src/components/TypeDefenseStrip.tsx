import { formatMultiplier, getDefenseMultipliers } from "@/lib/type-chart";
import { POKEMON_TYPES, type PokemonType, type TypeChart } from "@/types/pokedex";
import { TypeBadge } from "./TypeBadge";

interface TypeDefenseStripProps {
  name: string;
  types: readonly PokemonType[];
  chart: TypeChart;
  accentColor: string;
}

export function TypeDefenseStrip({
  name,
  types,
  chart,
  accentColor,
}: TypeDefenseStripProps) {
  const multipliers = getDefenseMultipliers(types, chart);

  return (
    <section className="mt-8">
      <h2
        style={{ color: accentColor }}
        className="text-[16px] font-bold tracking-tight"
      >
        Type Defenses
      </h2>
      <p className="mt-1.5 text-[14px] text-[#747476]">
        The effectiveness of each type on {name}.
      </p>

      <div className="mt-4 grid grid-cols-9 gap-y-3.5 text-center">
        {POKEMON_TYPES.map((type) => {
          const mult = multipliers[type];
          const label = formatMultiplier(mult);
          return (
            <div key={type} className="flex flex-col items-center gap-1.5">
              <TypeBadge type={type} variant="square" />
              <span
                className={`min-h-[18px] text-[12px] font-medium tabular-nums ${
                  mult >= 2
                    ? "font-bold text-[#EA5D60]"
                    : mult === 0
                    ? "font-semibold text-[#17171B]"
                    : "text-[#747476]"
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
