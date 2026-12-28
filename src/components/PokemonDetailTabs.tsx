"use client";

import { usePathname } from "next/navigation";
import { ElasticTabPill } from "./motion/ElasticTabPill";

interface PokemonDetailTabsProps {
  id: number;
}

export function PokemonDetailTabs({ id }: PokemonDetailTabsProps) {
  const pathname = usePathname();
  const normalizedPath = pathname.replace(/\/+$/, "");
  const base = `/pokemon/${id}`;

  const tabs = [
    { key: "about", href: base, label: "About" },
    { key: "stats", href: `${base}/stats`, label: "Base Stats" },
    { key: "evolution", href: `${base}/evolution`, label: "Evolution" },
  ];

  const activeKey =
    normalizedPath === `${base}/stats`
      ? "stats"
      : normalizedPath === `${base}/evolution`
      ? "evolution"
      : "about";

  return (
    <div className="relative z-10 mx-auto mt-6 mb-5 max-w-2xl px-6">
      <ElasticTabPill
        items={tabs}
        activeKey={activeKey}
        ariaLabel="Pokémon detail sections"
      />
    </div>
  );
}
