import { notFound } from "next/navigation";
import { TypeBadge } from "@/components/TypeBadge";
import { getPokemonById } from "@/lib/catalog";
import { formatCatchRate, formatHeight, formatWeight } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";

export default async function PokemonAboutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const pokemon = getPokemonById(Number.parseInt(id, 10));
  if (!pokemon) notFound();

  const theme = TYPE_THEME[pokemon.types[0]];
  const catchInfo = formatCatchRate(pokemon.training.catchRate);
  const normalAbilities = pokemon.abilities.filter((a) => !a.isHidden);
  const hiddenAbilities = pokemon.abilities.filter((a) => a.isHidden);

  const friendshipText =
    pokemon.training.baseFriendship === null
      ? "—"
      : pokemon.training.baseFriendship === 70
      ? "70 (normal)"
      : String(pokemon.training.baseFriendship);

  const baseExpText =
    pokemon.training.baseExp === null ? "—" : String(pokemon.training.baseExp);

  return (
    <div className="space-y-8">
      {/* Flavor Text */}
      <p className="text-[15px] leading-relaxed text-[#747476]">
        {pokemon.flavorText}
      </p>

      {/* Pokédex Data */}
      <section>
        <h2
          style={{ color: theme.badgeBg }}
          className="text-[16px] font-bold tracking-tight"
        >
          Pokédex Data
        </h2>

        <dl className="mt-4 space-y-3.5 text-[14px]">
          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Species</dt>
            <dd className="text-[#747476]">{pokemon.genus || "—"}</dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Height</dt>
            <dd className="text-[#747476] tabular-nums">
              {formatHeight(pokemon.heightMeters)}
            </dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Weight</dt>
            <dd className="text-[#747476] tabular-nums">
              {formatWeight(pokemon.weightKg)}
            </dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Abilities</dt>
            <dd className="space-y-1 text-[#747476]">
              {normalAbilities.map((ability, idx) => (
                <div key={ability.name}>
                  {idx + 1}. {ability.name}
                </div>
              ))}
              {hiddenAbilities.map((ability) => (
                <div key={ability.name} className="text-[12px] text-[#747476]/85">
                  {ability.name} (hidden ability)
                </div>
              ))}
            </dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-center gap-3">
            <dt className="font-semibold text-[#17171B]">Weaknesses</dt>
            <dd className="flex flex-wrap gap-2">
              {pokemon.weaknesses.map((w) => (
                <TypeBadge key={w} type={w} variant="square" />
              ))}
            </dd>
          </div>
        </dl>
      </section>

      {/* Training */}
      <section>
        <h2
          style={{ color: theme.badgeBg }}
          className="text-[16px] font-bold tracking-tight"
        >
          Training
        </h2>

        <dl className="mt-4 space-y-3.5 text-[14px]">
          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">EV Yield</dt>
            <dd className="text-[#747476]">{pokemon.training.evYield}</dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Catch Rate</dt>
            <dd className="text-[#747476] tabular-nums">{catchInfo.display}</dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Base Friendship</dt>
            <dd className="text-[#747476] tabular-nums">{friendshipText}</dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Base Exp</dt>
            <dd className="text-[#747476] tabular-nums">{baseExpText}</dd>
          </div>

          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <dt className="font-semibold text-[#17171B]">Growth Rate</dt>
            <dd className="text-[#747476]">{pokemon.training.growthRate}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
