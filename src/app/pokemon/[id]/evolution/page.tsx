import { notFound } from "next/navigation";
import { EvolutionChart } from "@/components/EvolutionChart";
import { getPokemonById } from "@/lib/catalog";
import { TYPE_THEME } from "@/lib/type-theme";

export default async function PokemonEvolutionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const pokemon = getPokemonById(Number.parseInt(id, 10));
  if (!pokemon) notFound();

  const theme = TYPE_THEME[pokemon.types[0]];

  return (
    <EvolutionChart
      chain={pokemon.evolutionChain}
      currentId={pokemon.id}
      accentColor={theme.badgeBg}
    />
  );
}
