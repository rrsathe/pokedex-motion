"use client";

import Link from "next/link";
import { LayoutGrid, SlidersHorizontal } from "lucide-react";
import { PokeballWatermark } from "./DecorPatterns";

interface PokedexHeaderProps {
  activeGen: number | null;
  hasCustomSort: boolean;
  activeFilterCount: number;
  onOpenSort: () => void;
  onOpenFilter: () => void;
}

export function PokedexHeader({
  activeGen,
  hasCustomSort,
  activeFilterCount,
  onOpenSort,
  onOpenFilter,
}: PokedexHeaderProps) {
  const generationsHref = activeGen ? `/generations?gen=${activeGen}` : "/generations";

  return (
    <header className="relative overflow-hidden pt-7 pb-4">
      {/* Faint Pokéball arc in header background */}
      <PokeballWatermark className="pointer-events-none absolute -top-28 left-1/2 h-[260px] w-[260px] -translate-x-1/2 text-[#F2F2F2]" />

      <div className="relative z-10 flex items-center justify-end gap-2">
        <Link
          href={generationsHref}
          aria-label="Browse by generation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2]"
        >
          <LayoutGrid className="h-5 w-5" />
        </Link>

        <button
          type="button"
          onClick={onOpenSort}
          aria-label="Sort Pokémon"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M4 7h16" />
            <path d="M7 12h10" />
            <path d="M10 17h4" />
          </svg>
          {hasCustomSort && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EA5D60]"
            />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenFilter}
          aria-label="Filter Pokémon"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2]"
        >
          <SlidersHorizontal className="h-5 w-5" />
          {activeFilterCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EA5D60] px-1 text-[10px] font-bold text-white tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="relative z-10 mt-3">
        <h1 className="text-[32px] font-bold tracking-tight text-[#17171B]">
          Pokédex
        </h1>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[#747476]">
          Search for Pokémon by name or using the National Pokédex number.
        </p>
      </div>
    </header>
  );
}
