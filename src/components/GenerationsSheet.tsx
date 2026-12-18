"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { GenerationMeta } from "@/lib/generations";
import { DotGridPattern, PokeballWatermark } from "./DecorPatterns";

export interface GenerationCardData extends GenerationMeta {
  starterSprites: { id: number; name: string; spriteUrl: string }[];
}

interface GenerationsSheetProps {
  generations: GenerationCardData[];
}

export function GenerationsSheet({ generations }: GenerationsSheetProps) {
  const searchParams = useSearchParams();
  const genParam = searchParams.get("gen");
  const activeGen = genParam ? Number.parseInt(genParam, 10) : null;

  return (
    <div className="mx-auto w-full max-w-[1000px] px-6 pb-16 pt-8 sm:px-8">
      <div className="flex items-center justify-between">
        <Link
          href={activeGen ? `/?gen=${activeGen}` : "/"}
          aria-label="Back to Pokédex"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2]"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
      </div>

      <h1 className="mt-4 text-[30px] font-bold tracking-tight text-[#17171B]">
        Generations
      </h1>
      <p className="mt-1.5 text-[15px] text-[#747476]">
        Use search for generations to explore your Pokémon!
      </p>

      <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
        {generations.map((gen) => {
          const isActive = activeGen === gen.number;
          return (
            <Link
              key={gen.number}
              href={`/?gen=${gen.number}`}
              className={`group relative flex flex-col items-center justify-between overflow-hidden rounded-[14px] px-4 py-5 transition-transform duration-200 hover:-translate-y-0.5 ${
                isActive
                  ? "bg-[#EA5D60] text-white shadow-[0_12px_24px_-8px_rgba(234,93,96,0.55)]"
                  : "bg-[#F2F2F2] text-[#17171B] hover:bg-[#EAEAEF]"
              }`}
            >
              <DotGridPattern
                cols={4}
                rows={2}
                className={`pointer-events-none absolute left-3 top-2.5 h-6 w-12 ${
                  isActive ? "text-white/35" : "text-[#747476]/20"
                }`}
              />
              <PokeballWatermark
                className={`pointer-events-none absolute -bottom-7 -right-7 h-28 w-28 ${
                  isActive ? "text-white/20" : "text-white/80"
                }`}
              />

              <div className="relative z-10 mt-2 flex items-center justify-center gap-1 sm:gap-2">
                {gen.starterSprites.map((starter) => (
                  <Image
                    key={starter.id}
                    src={starter.spriteUrl}
                    alt={starter.name}
                    width={52}
                    height={52}
                    sizes="52px"
                    className="h-11 w-11 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-13 sm:w-13"
                  />
                ))}
              </div>

              <div className="relative z-10 mt-3 text-center">
                <span className="block text-[15px] font-semibold">
                  {gen.label}
                </span>
                <span
                  className={`mt-0.5 block text-[11px] font-medium ${
                    isActive ? "text-white/85" : "text-[#747476]"
                  }`}
                >
                  {gen.region}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
