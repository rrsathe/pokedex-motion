import { Suspense } from "react";
import { PokedexBrowser } from "@/components/PokedexBrowser";
import { getAllPokemonList, getCatalogMaxId } from "@/lib/catalog";

function PokedexListSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 pb-16 pt-10 sm:px-8">
      <div className="h-9 w-40 animate-pulse rounded-lg bg-[#F2F2F2]" />
      <div className="mt-3 h-5 w-80 max-w-full animate-pulse rounded-lg bg-[#F2F2F2]" />
      <div className="mt-6 h-[52px] w-full animate-pulse rounded-[10px] bg-[#F2F2F2]" />
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[118px] animate-pulse rounded-[12px] bg-[#F2F2F2]"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const items = getAllPokemonList();
  const catalogMaxId = getCatalogMaxId();

  return (
    <main className="min-h-screen bg-white">
      <Suspense fallback={<PokedexListSkeleton />}>
        <PokedexBrowser items={items} catalogMaxId={catalogMaxId} />
      </Suspense>
    </main>
  );
}
