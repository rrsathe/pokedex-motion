"use client";

import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { usePokedexStore } from "@/context/PokedexStore";
import { getShinySpriteUrl } from "@/lib/motion";
import { formatDexNumber } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";
import type { PokemonListItem } from "@/types/pokedex";
import { DotGridPattern, PokeballWatermark } from "./DecorPatterns";
import { LiquidHeart } from "./motion/LiquidHeart";
import { HandoffImage } from "./motion/SkeletonHandoff";
import { TypeBadge } from "./TypeBadge";

interface PokemonCardProps {
  pokemon: PokemonListItem;
  returnUrl?: string;
}

export function PokemonCard({ pokemon, returnUrl = "/" }: PokemonCardProps) {
  const theme = TYPE_THEME[pokemon.types[0]];
  const { shinyMode, isFavorite, toggleFavorite, team, addToTeam, removeFromTeam } =
    usePokedexStore();

  const favorite = isFavorite(pokemon.id);
  const inTeam = team.some((m) => m.id === pokemon.id);
  const teamFull = team.length >= 6;
  const spriteSrc = shinyMode
    ? getShinySpriteUrl(pokemon.spriteUrl)
    : pokemon.spriteUrl;

  function handleNavigate() {
    try {
      if (returnUrl.startsWith("/") && !returnUrl.startsWith("//")) {
        sessionStorage.setItem("pokedex:returnUrl", returnUrl);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function handleTeamToggle(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (inTeam) {
      removeFromTeam(pokemon.id);
    } else if (!teamFull) {
      addToTeam({
        id: pokemon.id,
        slug: pokemon.slug,
        name: pokemon.name,
        types: pokemon.types,
        spriteUrl: pokemon.spriteUrl,
      });
    }
  }

  return (
    <div
      style={{
        backgroundColor: theme.cardBg,
        boxShadow: `0 10px 20px -8px ${theme.shadowColor}`,
      }}
      className="group relative flex min-h-[118px] items-center justify-between overflow-visible rounded-[12px] p-5 transition-transform duration-200 hover:-translate-y-0.5"
    >
      {/* Stretched link covering the card without nesting interactive buttons */}
      <Link
        href={`/pokemon/${pokemon.id}`}
        onClick={handleNavigate}
        aria-label={`View ${pokemon.name} (${formatDexNumber(pokemon.id)})`}
        className="absolute inset-0 z-10 rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17171B]"
      />

      {/* Inner clipped background layer so overlapping artwork never clips */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[12px]">
        <DotGridPattern
          cols={5}
          rows={3}
          className="absolute left-[92px] top-1.5 h-8 w-16 text-white/35"
        />
        <PokeballWatermark className="absolute -bottom-5 -right-4 h-32 w-32 text-white/20 transition-transform duration-300 group-hover:scale-105" />
      </div>

      <div className="pointer-events-none relative z-10 flex max-w-[60%] flex-col">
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
        <HandoffImage
          src={spriteSrc}
          fallbackSrc={pokemon.spriteUrl}
          alt={pokemon.name}
          width={126}
          height={126}
          sizes="126px"
          skeletonClassName="bg-white/30"
          roundedClassName="rounded-full"
          wrapperClassName="absolute -top-8 right-0 h-[124px] w-[124px]"
          className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.16)] transition-transform duration-200 group-hover:scale-105"
        />
      </div>

      {/* Interactive action cluster above the stretched link */}
      <div className="relative z-20 -mr-1.5 -mt-14 flex flex-col items-center gap-1.5 self-start">
        <LiquidHeart
          active={favorite}
          onToggle={() => toggleFavorite(pokemon.id)}
          idSuffix={pokemon.id}
          label={
            favorite
              ? `Remove ${pokemon.name} from favorites`
              : `Favorite ${pokemon.name}`
          }
          size={19}
        />
        <button
          type="button"
          onClick={handleTeamToggle}
          disabled={!inTeam && teamFull}
          aria-label={
            inTeam
              ? `Remove ${pokemon.name} from team`
              : teamFull
              ? "Team is full (6/6)"
              : `Add ${pokemon.name} to team`
          }
          title={
            inTeam
              ? "In team (click to remove)"
              : teamFull
              ? "Team full (6/6)"
              : "Add to team"
          }
          className={`inline-flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-[2px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            inTeam
              ? "bg-white text-[#17171B] shadow-xs"
              : teamFull
              ? "cursor-not-allowed bg-black/10 text-white/40"
              : "bg-black/15 text-white hover:bg-black/25"
          }`}
        >
          {inTeam ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
