import { Suspense } from "react";
import {
  GenerationsSheet,
  type GenerationCardData,
} from "@/components/GenerationsSheet";
import { getPokemonById } from "@/lib/catalog";
import { GENERATIONS } from "@/lib/generations";

export const metadata = {
  title: "Generations | Pokédex",
};

export default function GenerationsPage() {
  const generations: GenerationCardData[] = GENERATIONS.map((gen) => ({
    ...gen,
    starterSprites: gen.starters
      .map((id) => getPokemonById(id))
      .filter((p): p is NonNullable<typeof p> => p !== undefined)
      .map((p) => ({
        id: p.id,
        name: p.name,
        spriteUrl: p.spriteUrl,
      })),
  }));

  return (
    <main className="min-h-screen bg-white">
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <GenerationsSheet generations={generations} />
      </Suspense>
    </main>
  );
}
