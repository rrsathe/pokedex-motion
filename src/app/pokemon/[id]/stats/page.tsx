import { notFound } from "next/navigation";
import { StatBarTable } from "@/components/StatBarTable";
import { TypeDefenseStrip } from "@/components/TypeDefenseStrip";
import { getPokemonById, getTypeChart } from "@/lib/catalog";
import { TYPE_THEME } from "@/lib/type-theme";

export default async function PokemonStatsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const pokemon = getPokemonById(Number.parseInt(id, 10));
  if (!pokemon) notFound();

  const theme = TYPE_THEME[pokemon.types[0]];
  const chart = getTypeChart();

  return (
    <div>
      <StatBarTable
        id={pokemon.id}
        baseStats={pokemon.baseStats}
        accentColor={theme.badgeBg}
      />
      <TypeDefenseStrip
        name={pokemon.name}
        types={pokemon.types}
        chart={chart}
        accentColor={theme.badgeBg}
      />
    </div>
  );
}
