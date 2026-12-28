import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PokemonDetailHero } from "@/components/PokemonDetailHero";
import { PokemonDetailTabs } from "@/components/PokemonDetailTabs";
import { getAllPokemonList, getPokemonById } from "@/lib/catalog";
import { formatDexNumber } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";

function parsePokemonParam(rawId: string) {
  if (!/^\d+$/.test(rawId)) return undefined;
  return getPokemonById(Number.parseInt(rawId, 10));
}

export async function generateStaticParams() {
  if (process.env.GITHUB_PAGES === "true") {
    return getAllPokemonList().map((p) => ({ id: String(p.id) }));
  }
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
      <PokemonDetailHero
        pokemon={{
          id: pokemon.id,
          slug: pokemon.slug,
          name: pokemon.name,
          types: pokemon.types,
          spriteUrl: pokemon.spriteUrl,
        }}
      >
        <PokemonDetailTabs id={pokemon.id} />
      </PokemonDetailHero>

      {/* White Overlapping Content Sheet */}
      <main className="relative z-20 flex-1 rounded-t-[30px] bg-white px-6 pb-16 pt-8 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] sm:px-8">
        <div className="mx-auto max-w-2xl">{children}</div>
      </main>
    </div>
  );
}
