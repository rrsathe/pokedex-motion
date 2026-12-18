import { getStatRows, getStatTotal } from "@/lib/stats";
import type { StatValues } from "@/types/pokedex";

interface StatBarTableProps {
  id: number;
  baseStats: StatValues;
  accentColor: string;
}

export function StatBarTable({
  id,
  baseStats,
  accentColor,
}: StatBarTableProps) {
  const rows = getStatRows(baseStats, id);
  const total = getStatTotal(baseStats);

  return (
    <section>
      <h2
        style={{ color: accentColor }}
        className="text-[16px] font-bold tracking-tight"
      >
        Base Stats
      </h2>

      <div className="mt-4 space-y-3.5">
        {rows.map((row) => (
          <div
            key={row.key}
            className="grid grid-cols-[66px_38px_1fr_34px_34px] items-center gap-2.5 text-[14px]"
          >
            <span className="font-semibold text-[#17171B]">{row.label}</span>
            <span className="text-right font-medium text-[#747476] tabular-nums">
              {row.base}
            </span>
            <div
              role="progressbar"
              aria-label={`${row.label} base stat`}
              aria-valuenow={row.base}
              aria-valuemin={0}
              aria-valuemax={180}
              className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2F2]"
            >
              <div
                style={{
                  width: `${row.barPercent}%`,
                  backgroundColor: accentColor,
                }}
                className="h-full rounded-full transition-all duration-300"
              />
            </div>
            <span className="text-right font-medium text-[#747476] tabular-nums">
              {row.min}
            </span>
            <span className="text-right font-medium text-[#747476] tabular-nums">
              {row.max}
            </span>
          </div>
        ))}

        {/* Total + Min/Max header row */}
        <div className="grid grid-cols-[66px_38px_1fr_34px_34px] items-center gap-2.5 pt-1 text-[14px]">
          <span className="font-semibold text-[#17171B]">Total</span>
          <span className="text-right font-bold text-[#17171B] tabular-nums">
            {total}
          </span>
          <span />
          <span className="text-right text-[12px] font-semibold text-[#17171B]">
            Min
          </span>
          <span className="text-right text-[12px] font-semibold text-[#17171B]">
            Max
          </span>
        </div>
      </div>

      <p className="mt-5 text-[12px] leading-relaxed text-[#747476]">
        The ranges shown on the right are for a level 100 Pokémon. Maximum
        values are based on a beneficial nature, 252 EVs, 31 IVs; minimum values
        are based on a hindering nature, 0 EVs, 0 IVs.
        {id === 292 &&
          " Shedinja always has 1 HP regardless of EVs, IVs, or level."}
      </p>
    </section>
  );
}
