import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { flattenEvolutionEdges, isSingleStage } from "@/lib/evolution";
import { formatDexNumber } from "@/lib/stats";
import type { EvolutionNode } from "@/types/pokedex";
import { PokeballWatermark } from "./DecorPatterns";

interface EvolutionChartProps {
  chain: EvolutionNode;
  currentId: number;
  accentColor: string;
}

function StageNodeCard({
  node,
  isCurrent,
}: {
  node: EvolutionNode;
  isCurrent: boolean;
}) {
  return (
    <Link
      href={`/pokemon/${node.dexNumber}/evolution`}
      className={`group flex flex-col items-center rounded-[14px] p-2.5 text-center transition-colors ${
        isCurrent ? "bg-[#F2F2F2]/80" : "hover:bg-[#F2F2F2]/50"
      }`}
    >
      <div className="relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24">
        <PokeballWatermark className="pointer-events-none absolute inset-0 h-full w-full text-[#F2F2F2]" />
        <Image
          src={node.spriteUrl}
          alt={node.name}
          width={88}
          height={88}
          sizes="88px"
          className="relative z-10 h-[72px] w-[72px] object-contain transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20"
        />
      </div>
      <span className="mt-1.5 text-[11px] font-medium text-[#747476] tabular-nums">
        {formatDexNumber(node.dexNumber)}
      </span>
      <span
        className={`mt-0.5 text-[14px] leading-tight text-[#17171B] ${
          isCurrent ? "font-bold" : "font-semibold"
        }`}
      >
        {node.name}
      </span>
    </Link>
  );
}

export function EvolutionChart({
  chain,
  currentId,
  accentColor,
}: EvolutionChartProps) {
  const singleStage = isSingleStage(chain);
  const edges = flattenEvolutionEdges(chain);

  return (
    <section>
      <h2
        style={{ color: accentColor }}
        className="text-[16px] font-bold tracking-tight"
      >
        Evolution Chart
      </h2>

      {singleStage ? (
        <div className="mt-6 flex flex-col items-center rounded-[16px] bg-[#F2F2F2]/50 py-8">
          <StageNodeCard node={chain} isCurrent={chain.dexNumber === currentId} />
          <p className="mt-3 text-[14px] font-medium text-[#747476]">
            Does not evolve.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {edges.map((edge, idx) => (
            <div
              key={`${edge.from.dexNumber}-${edge.to.dexNumber}-${idx}`}
              className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4"
            >
              <StageNodeCard
                node={edge.from}
                isCurrent={edge.from.dexNumber === currentId}
              />

              <div className="flex max-w-[116px] flex-col items-center justify-center text-center">
                <ArrowRight className="h-5 w-5 text-[#747476]" aria-hidden="true" />
                <div className="mt-1 flex flex-col gap-0.5">
                  {(edge.conditions.length > 0
                    ? edge.conditions
                    : [{ label: "Level up", trigger: "level-up" }]
                  ).map((cond, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[11px] font-bold leading-snug text-[#17171B]"
                    >
                      ({cond.label})
                    </span>
                  ))}
                </div>
              </div>

              <StageNodeCard
                node={edge.to}
                isCurrent={edge.to.dexNumber === currentId}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
