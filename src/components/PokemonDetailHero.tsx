"use client";

import { Sparkles, Check, Plus } from "lucide-react";
import { usePokedexStore } from "@/context/PokedexStore";
import { getShinySpriteUrl } from "@/lib/motion";
import { formatDexNumber } from "@/lib/stats";
import type { PokemonType } from "@/types/pokedex";
import { BackButton } from "./BackButton";
import { DotGridPattern } from "./DecorPatterns";
import { LiquidHeart } from "./motion/LiquidHeart";
import { MagneticButton } from "./motion/MagneticButton";
import { ProgressActionButton } from "./motion/ProgressActionButton";
import { HandoffImage } from "./motion/SkeletonHandoff";
import { SquashToggle } from "./motion/SquashToggle";
import { TypeBadge } from "./TypeBadge";

interface PokemonDetailHeroProps {
  pokemon: {
    id: number;
    slug: string;
    name: string;
    types: [PokemonType] | [PokemonType, PokemonType];
    spriteUrl: string;
  };
  children: React.ReactNode;
}

/**
 * Client hero wrapper for the Pokémon detail layout combining shiny toggle,
 * liquid favorite heart, skeleton handoff artwork, and morphing catch CTA.
 */
export function PokemonDetailHero({ pokemon, children }: PokemonDetailHeroProps) {
  const { shinyMode, setShinyMode, isFavorite, toggleFavorite, team, addToTeam } =
    usePokedexStore();

  const favorite = isFavorite(pokemon.id);
  const inTeam = team.some((m) => m.id === pokemon.id);
  const spriteSrc = shinyMode
    ? getShinySpriteUrl(pokemon.spriteUrl)
    : pokemon.spriteUrl;

  async function handleCatch(setProgress: (p: number) => void) {
    for (const p of [0.22, 0.5, 0.78, 1]) {
      setProgress(p);
      await new Promise((resolve) => window.setTimeout(resolve, 120));
    }

    const res = addToTeam({
      id: pokemon.id,
      slug: pokemon.slug,
      name: pokemon.name,
      types: pokemon.types,
      spriteUrl: pokemon.spriteUrl,
    });

    if (!res.ok) {
      return {
        ok: false,
        errorMessage:
          res.reason === "full" ? "Team full (6/6)" : "Already in team",
      };
    }

    return { ok: true };
  }

  return (
    <div className="relative overflow-hidden pt-6">
      {/* Giant translucent uppercase name watermark */}
      <div
        aria-hidden="true"
        className="watermark-text pointer-events-none absolute inset-x-0 top-12 select-none overflow-hidden text-center text-[78px] font-black uppercase leading-none tracking-[0.06em] whitespace-nowrap sm:text-[108px]"
      >
        {pokemon.name}
      </div>

      <DotGridPattern
        cols={5}
        rows={5}
        className="pointer-events-none absolute -right-4 top-28 h-24 w-24 text-white/35"
      />

      <div className="relative z-10 mx-auto max-w-2xl px-6">
        <div className="flex items-center justify-between gap-3">
          <BackButton />

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-black/15 px-3 py-1 backdrop-blur-[2px]">
              <span className="text-[12px] font-semibold text-white">Shiny</span>
              <SquashToggle
                checked={shinyMode}
                onChange={setShinyMode}
                label="Toggle shiny artwork"
                size="sm"
                variant="hero"
                icon={<Sparkles className="h-3 w-3 text-[#EA5D60]" aria-hidden="true" />}
              />
            </div>

            <LiquidHeart
              active={favorite}
              onToggle={() => toggleFavorite(pokemon.id)}
              idSuffix={`hero-${pokemon.id}`}
              label={
                favorite
                  ? `Remove ${pokemon.name} from favorites`
                  : `Favorite ${pokemon.name}`
              }
              variant="hero"
              size={22}
              className="h-9 w-9"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-5 sm:gap-8">
          <div className="relative h-[132px] w-[132px] shrink-0 sm:h-[156px] sm:w-[156px]">
            <HandoffImage
              src={spriteSrc}
              fallbackSrc={pokemon.spriteUrl}
              alt={pokemon.name}
              width={160}
              height={160}
              priority
              sizes="(max-width: 640px) 132px, 156px"
              skeletonClassName="bg-white/25"
              roundedClassName="rounded-full"
              wrapperClassName="h-full w-full"
              className="h-full w-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.18)]"
            />
          </div>

          <div className="min-w-0">
            <span className="text-[14px] font-bold tracking-wide text-[#17171B]/60 tabular-nums">
              {formatDexNumber(pokemon.id)}
            </span>
            <h1 className="mt-0.5 break-words text-[30px] font-bold leading-tight text-white sm:text-[36px]">
              {pokemon.name}
            </h1>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} variant="pill" />
              ))}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              {inTeam ? (
                <MagneticButton
                  type="button"
                  disabled
                  className="inline-flex h-[40px] items-center rounded-[10px] bg-white/20 px-4 text-[13px] font-semibold text-white backdrop-blur-[2px]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>In Your Team</span>
                </MagneticButton>
              ) : (
                <ProgressActionButton
                  label="Catch Pokémon"
                  successLabel="Caught!"
                  errorLabel="Team full"
                  icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  onAction={handleCatch}
                  className="h-[40px] min-w-[148px]"
                  surfaceClassName="bg-[#17171B] text-white hover:bg-[#2a2a30] shadow-md"
                  trackClassName="bg-black/25"
                  fillClassName="bg-white"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}
