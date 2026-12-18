import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/BackButton";
import { DotGridPattern } from "@/components/DecorPatterns";
import { PokemonDetailTabs } from "@/components/PokemonDetailTabs";
import { TypeBadge } from "@/components/TypeBadge";
import { getPokemonById } from "@/lib/catalog";
import { formatDexNumber } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";

function parsePokemonParam(rawId: string) {
  if (!/^\d+$/.test(rawId)) return undefined;
  return getPokemonById(Number.parseInt(rawId, 10));
}

export async function generateStaticParams() {
  return Array.from({ length: 30 }, (_, i) => ({ id: String(i + 1) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pokemon = parsePokemonParam(id);
  if (!pokemon) {
    return { title: "Pokémon Not Found | Pokédex" };
  }
  return {
    title: `${pokemon.name} (${formatDexNumber(pokemon.id)}) | Pokédex`,
    description: pokemon.flavorText,
  };
}

export default async function PokemonDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pokemon = parsePokemonParam(id);

  if (!pokemon) {
    notFound();
  }

  const theme = TYPE_THEME[pokemon.types[0]];

  return (
    <div
      style={{ backgroundColor: theme.cardBg }}
      className="flex min-h-screen flex-col"
    >
      {/* Colored Hero Header */}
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
          <BackButton />

          <div className="mt-3 flex items-center justify-center gap-5 sm:gap-8">
            <div className="relative h-[132px] w-[132px] shrink-0 sm:h-[156px] sm:w-[156px]">
              <Image
                src={pokemon.spriteUrl}
                alt={pokemon.name}
                width={160}
                height={160}
                priority
                sizes="(max-width: 640px) 132px, 156px"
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
            </div>
          </div>
        </div>

        <PokemonDetailTabs id={pokemon.id} />
      </div>

      {/* White Overlapping Content Sheet */}
      <main className="relative z-20 flex-1 rounded-t-[30px] bg-white px-6 pb-16 pt-8 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] sm:px-8">
        <div className="mx-auto max-w-2xl">{children}</div>
      </main>
    </div>
  );
}
