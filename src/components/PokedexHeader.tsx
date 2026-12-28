"use client";

import Link from "next/link";
import { Check, Dices, LayoutGrid, SlidersHorizontal, Sparkles, Tag } from "lucide-react";
import { usePokedexStore } from "@/context/PokedexStore";
import type { SortMode } from "@/lib/filter";
import { GENERATIONS } from "@/lib/generations";
import { TYPE_THEME } from "@/lib/type-theme";
import { POKEMON_TYPES, type PokemonType } from "@/types/pokedex";
import { PokeballWatermark } from "./DecorPatterns";
import { PokedexLogo } from "./PokedexLogo";
import { MagneticButton } from "./motion/MagneticButton";
import { OriginAwareMenu } from "./motion/OriginAwareMenu";
import { SquashToggle } from "./motion/SquashToggle";
import { TypeIcon } from "./TypeIcon";

interface PokedexHeaderProps {
  activeGen: number | null;
  activeSort: SortMode;
  activeTypes: PokemonType[];
  activeFilterCount: number;
  onSelectGen: (gen: number | null) => void;
  onSelectSort: (sort: SortMode) => void;
  onToggleType: (type: PokemonType) => void;
  onRandomPokemon: () => void;
  onOpenFilter: () => void;
}

const SORT_OPTIONS: { mode: SortMode; label: string }[] = [
  { mode: "id-asc", label: "Smallest number first" },
  { mode: "id-desc", label: "Highest number first" },
  { mode: "name-asc", label: "A–Z" },
  { mode: "name-desc", label: "Z–A" },
];

export function PokedexHeader({
  activeGen,
  activeSort,
  activeTypes,
  activeFilterCount,
  onSelectGen,
  onSelectSort,
  onToggleType,
  onRandomPokemon,
  onOpenFilter,
}: PokedexHeaderProps) {
  const { shinyMode, setShinyMode } = usePokedexStore();
  const hasCustomSort = activeSort !== "id-asc";
  const generationsHref = activeGen ? `/generations?gen=${activeGen}` : "/generations";

  return (
    <header className="relative overflow-hidden pt-7 pb-4">
      {/* Faint Pokéball arc in header background */}
      <PokeballWatermark className="pointer-events-none absolute -top-28 left-1/2 h-[260px] w-[260px] -translate-x-1/2 text-[#F2F2F2]" />

      <div className="relative z-10 flex flex-wrap items-center justify-end gap-2">
        {/* 1. Toggle Squash: Shiny Sprite Toggle */}
        <div className="mr-auto flex items-center gap-2 rounded-full bg-[#F2F2F2] px-3 py-1.5">
          <span className="text-[12px] font-semibold text-[#17171B]">Shiny</span>
          <SquashToggle
            checked={shinyMode}
            onChange={setShinyMode}
            label="Toggle shiny Pokémon sprites"
            size="sm"
            icon={<Sparkles className="h-3 w-3 text-[#EA5D60]" aria-hidden="true" />}
          />
        </div>

        {/* 3. Magnetic Button: Random Pokémon CTA */}
        <MagneticButton
          type="button"
          onClick={onRandomPokemon}
          aria-label="Open a random Pokémon"
          className="inline-flex h-10 items-center rounded-full bg-[#EA5D60] px-4 text-[13px] font-semibold text-white shadow-[0_8px_18px_-6px_rgba(234,93,96,0.55)] hover:bg-[#dc4f52]"
        >
          <Dices className="h-4 w-4" aria-hidden="true" />
          <span>Random Pokémon</span>
        </MagneticButton>

        {/* 7. Origin-Aware Menu: Generation Selector */}
        <OriginAwareMenu
          label="Generation selector"
          menuClassName="w-[248px]"
          trigger={(props) => (
            <button
              ref={props.ref}
              type="button"
              onClick={props.toggle}
              aria-expanded={props["aria-expanded"]}
              aria-haspopup={props["aria-haspopup"]}
              aria-label="Select generation"
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2] ${
                props.open ? "bg-[#F2F2F2]" : ""
              }`}
            >
              <LayoutGrid className="h-5 w-5" />
              {activeGen !== null && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EA5D60]"
                />
              )}
            </button>
          )}
        >
          {(close) => (
            <div className="space-y-1">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#747476]">
                  Generation
                </span>
                <Link
                  href={generationsHref}
                  onClick={close}
                  className="text-[11px] font-semibold text-[#EA5D60] hover:underline"
                >
                  Gallery →
                </Link>
              </div>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={activeGen === null}
                onClick={() => {
                  onSelectGen(null);
                  close();
                }}
                className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  activeGen === null
                    ? "bg-[#EA5D60]/10 font-semibold text-[#EA5D60]"
                    : "text-[#17171B] hover:bg-[#F2F2F2]"
                }`}
              >
                <span>All Generations</span>
                {activeGen === null && <Check className="h-4 w-4" />}
              </button>
              <div className="max-h-[260px] space-y-0.5 overflow-y-auto pr-0.5">
                {GENERATIONS.map((gen) => {
                  const selected = activeGen === gen.number;
                  return (
                    <button
                      key={gen.number}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onSelectGen(gen.number);
                        close();
                      }}
                      className={`flex w-full items-center justify-between rounded-[10px] px-3 py-1.5 text-left text-[13px] transition-colors ${
                        selected
                          ? "bg-[#EA5D60]/10 font-semibold text-[#EA5D60]"
                          : "text-[#17171B] hover:bg-[#F2F2F2]"
                      }`}
                    >
                      <span>
                        {gen.label}{" "}
                        <span className="text-[11px] text-[#747476]">
                          · {gen.region}
                        </span>
                      </span>
                      {selected && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </OriginAwareMenu>

        {/* 7. Origin-Aware Menu: Quick Type Filter */}
        <OriginAwareMenu
          label="Quick type filter"
          menuClassName="w-[264px]"
          trigger={(props) => (
            <button
              ref={props.ref}
              type="button"
              onClick={props.toggle}
              aria-expanded={props["aria-expanded"]}
              aria-haspopup={props["aria-haspopup"]}
              aria-label="Quick type filter"
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2] ${
                props.open ? "bg-[#F2F2F2]" : ""
              }`}
            >
              <Tag className="h-5 w-5" />
              {activeTypes.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EA5D60] px-1 text-[10px] font-bold text-white tabular-nums">
                  {activeTypes.length}
                </span>
              )}
            </button>
          )}
        >
          {() => (
            <div className="p-1">
              <div className="mb-2 flex items-center justify-between px-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#747476]">
                  Type Filter (max 2)
                </span>
                <span className="text-[11px] font-medium text-[#747476] tabular-nums">
                  {activeTypes.length}/2
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {POKEMON_TYPES.map((type) => {
                  const selected = activeTypes.includes(type);
                  const theme = TYPE_THEME[type];
                  const disabled = !selected && activeTypes.length >= 2;
                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={disabled}
                      onClick={() => onToggleType(type)}
                      style={selected ? { backgroundColor: theme.badgeBg } : undefined}
                      className={`inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        selected
                          ? "text-white shadow-xs"
                          : disabled
                          ? "cursor-not-allowed bg-[#F2F2F2]/60 text-[#747476]/40"
                          : "bg-[#F2F2F2] text-[#17171B] hover:bg-[#E5E5E7]"
                      }`}
                    >
                      <TypeIcon type={type} className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </OriginAwareMenu>

        {/* 7. Origin-Aware Menu: Sort Dropdown */}
        <OriginAwareMenu
          label="Sort Pokémon"
          menuClassName="w-[228px]"
          trigger={(props) => (
            <button
              ref={props.ref}
              type="button"
              onClick={props.toggle}
              aria-expanded={props["aria-expanded"]}
              aria-haspopup={props["aria-haspopup"]}
              aria-label="Sort Pokémon"
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#17171B] transition-colors hover:bg-[#F2F2F2] ${
                props.open ? "bg-[#F2F2F2]" : ""
              }`}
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
          )}
        >
          {(close) => (
            <div className="space-y-1">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#747476]">
                Sort by
              </div>
              {SORT_OPTIONS.map((option) => {
                const selected = option.mode === activeSort;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      onSelectSort(option.mode);
                      close();
                    }}
                    className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                      selected
                        ? "bg-[#EA5D60]/10 font-semibold text-[#EA5D60]"
                        : "text-[#17171B] hover:bg-[#F2F2F2]"
                    }`}
                  >
                    <span>{option.label}</span>
                    {selected && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          )}
        </OriginAwareMenu>

        {/* Advanced Filter Sheet Trigger */}
        <button
          type="button"
          onClick={onOpenFilter}
          aria-label="Advanced filters"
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
        <div className="flex items-center gap-3">
          <PokedexLogo className="h-10 w-10 shrink-0" />
          <h1 className="text-[32px] font-bold tracking-tight text-[#17171B]">
            Pokédex
          </h1>
        </div>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[#747476]">
          Search for Pokémon by name or using the National Pokédex number.
        </p>
      </div>
    </header>
  );
}
