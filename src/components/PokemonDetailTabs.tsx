"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PokeballWatermark } from "./DecorPatterns";

interface PokemonDetailTabsProps {
  id: number;
}

export function PokemonDetailTabs({ id }: PokemonDetailTabsProps) {
  const pathname = usePathname();
  const base = `/pokemon/${id}`;

  const tabs = [
    { href: base, label: "About", active: pathname === base },
    {
      href: `${base}/stats`,
      label: "Stats",
      active: pathname === `${base}/stats`,
    },
    {
      href: `${base}/evolution`,
      label: "Evolution",
      active: pathname === `${base}/evolution`,
    },
  ];

  return (
    <nav
      aria-label="Pokémon detail sections"
      className="relative z-10 mx-auto mt-6 grid max-w-2xl grid-cols-3 px-6 text-center"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`relative pb-4 pt-2 text-[15px] transition-colors ${
            tab.active
              ? "font-bold text-white"
              : "font-medium text-white/60 hover:text-white/90"
          }`}
        >
          {tab.active && (
            <PokeballWatermark className="pointer-events-none absolute -top-2 left-1/2 h-20 w-20 -translate-x-1/2 text-white/15" />
          )}
          <span className="relative z-10">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
