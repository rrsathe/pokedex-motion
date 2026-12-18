"use client";

import Image from "next/image";
import Link from "next/link";
import { formatDexNumber } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";
import type { PokemonListItem } from "@/types/pokedex";
import { DotGridPattern, PokeballWatermark } from "./DecorPatterns";
import { TypeBadge } from "./TypeBadge";

interface PokemonCardProps {
  pokemon: PokemonListItem;
  returnUrl?: string;
}

export function PokemonCard({ pokemon, returnUrl = "/" }: PokemonCardProps) {
  const theme = TYPE_THEME[pokemon.types[0]];

  function handleNavigate() {
    try {
      if (returnUrl.startsWith("/") && !returnUrl.startsWith("//")) {
        sessionStorage.setItem("pokedex:returnUrl", returnUrl);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  return (
    <Link
      href={`/pokemon/${pokemon.id}`}
      onClick={handleNavigate}
      style={{
        backgroundColor: theme.cardBg,
        boxShadow: `0 10px 20px -8px ${theme.shadowColor}`,
      }}
      className="group relative flex min-h-[118px] items-center justify-between overflow-visible rounded-[12px] p-5 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17171B]"
    >
      {/* Inner clipped background layer so overlapping artwork never clips */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[12px]">
        <DotGridPattern
          cols={5}
          rows={3}
          className="absolute left-[92px] top-1.5 h-8 w-16 text-white/35"
        />
        <PokeballWatermark className="absolute -bottom-5 -right-4 h-32 w-32 text-white/20 transition-transform duration-300 group-hover:scale-105" />
      </div>

      <div className="relative z-10 flex max-w-[62%] flex-col">
        <span className="text-[12px] font-bold tracking-wide text-[#17171B]/60 tabular-nums">
          {formatDexNumber(pokemon.id)}
        </span>
        <h2 className="mt-0.5 truncate text-[22px] font-bold leading-tight text-white">
          {pokemon.name}
        </h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} variant="pill" />
          ))}
        </div>
      </div>

      <div className="pointer-events-none relative z-10 h-[92px] w-[112px] shrink-0">
        <Image
          src={pokemon.spriteUrl}
          alt={pokemon.name}
          width={126}
          height={126}
          sizes="126px"
          className="absolute -top-8 right-0 h-[124px] w-[124px] object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.16)] transition-transform duration-200 group-hover:scale-105"
        />
      </div>
    </Link>
  );
}
