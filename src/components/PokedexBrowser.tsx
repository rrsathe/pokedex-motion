"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, X } from "lucide-react";
import { usePokedexStore } from "@/context/PokedexStore";
import {
  applyFiltersAndSort,
  countActiveFilters,
  createDefaultFilterState,
  parseFilterParams,
  serializeFilterParams,
  type FilterState,
} from "@/lib/filter";
import { getGenerationMeta } from "@/lib/generations";
import { TYPE_THEME } from "@/lib/type-theme";
import type { PokemonListItem, PokemonType } from "@/types/pokedex";
import { FilterSheet } from "./FilterSheet";
import { ExpandableSearchBar } from "./motion/ExpandableSearchBar";
import { PokedexHeader } from "./PokedexHeader";
import { PokemonCard } from "./PokemonCard";
import { TeamBuilderTray } from "./TeamBuilderTray";

interface PokedexBrowserProps {
  items: PokemonListItem[];
  catalogMaxId: number;
}

const PAGE_SIZE = 48;

export function PokedexBrowser({ items, catalogMaxId }: PokedexBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { favoriteIds } = usePokedexStore();

  const state = useMemo(
    () => parseFilterParams(searchParams, catalogMaxId),
    [searchParams, catalogMaxId]
  );

  const [searchOverride, setSearchOverride] = useState<{
    base: string;
    value: string;
  } | null>(null);
  const searchInput =
    searchOverride && searchOverride.base === state.q
      ? searchOverride.value
      : state.q;
  const [filterOpen, setFilterOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const currentUrl = useMemo(() => {
    const serialized = serializeFilterParams(state, catalogMaxId).toString();
    return serialized ? `/?${serialized}` : "/";
  }, [state, catalogMaxId]);

  const commitState = useCallback(
    (next: FilterState) => {
      const qs = serializeFilterParams(next, catalogMaxId).toString();
      router.replace(qs ? `/?${qs}` : "/", { scroll: false });
      setVisibleCount(PAGE_SIZE);
    },
    [catalogMaxId, router]
  );

  // Debounce search query -> URL sync (~150ms)
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === state.q) return;
    const timer = setTimeout(() => {
      commitState({ ...state, q: trimmed });
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput, state, commitState]);

  const filtered = useMemo(() => {
    const base = applyFiltersAndSort(items, state);
    if (!favoritesOnly) return base;
    const favSet = new Set(favoriteIds);
    return base.filter((p) => favSet.has(p.id));
  }, [favoriteIds, favoritesOnly, items, state]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const hasMore = visibleItems.length < filtered.length;
  const activeFilterCount = useMemo(
    () => countActiveFilters(state, catalogMaxId),
    [state, catalogMaxId]
  );

  useEffect(() => {
    if (!hasMore || !sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + PAGE_SIZE));
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, filtered.length]);

  const clearAllFilters = useCallback(() => {
    setSearchOverride(null);
    setFavoritesOnly(false);
    commitState(createDefaultFilterState(catalogMaxId));
  }, [catalogMaxId, commitState]);

  const handleToggleType = useCallback(
    (type: PokemonType) => {
      if (state.types.includes(type)) {
        commitState({
          ...state,
          types: state.types.filter((t) => t !== type),
        });
      } else if (state.types.length < 2) {
        commitState({
          ...state,
          types: [...state.types, type],
        });
      }
    },
    [commitState, state]
  );

  const handleRandomPokemon = useCallback(() => {
    const pool = filtered.length > 0 ? filtered : items;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    try {
      sessionStorage.setItem("pokedex:returnUrl", currentUrl);
    } catch {
      // Ignore storage errors
    }
    router.push(`/pokemon/${pick.id}`);
  }, [currentUrl, filtered, items, router]);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 pb-16 sm:px-8">
      <PokedexHeader
        activeGen={state.gen}
        activeSort={state.sort}
        activeTypes={state.types}
        activeFilterCount={activeFilterCount}
        onSelectGen={(gen) => commitState({ ...state, gen })}
        onSelectSort={(sort) => commitState({ ...state, sort })}
        onToggleType={handleToggleType}
        onRandomPokemon={handleRandomPokemon}
        onOpenFilter={() => setFilterOpen(true)}
      />

      {/* 8. Expandable Search Bar */}
      <ExpandableSearchBar
        value={searchInput}
        onChange={(val) => setSearchOverride({ base: state.q, value: val })}
        onClear={() => {
          setSearchOverride(null);
          commitState({ ...state, q: "" });
        }}
      />

      {/* 9. Velocity-Tilt Team Builder + 2. Hold to Confirm + 6. Progress Export */}
      <TeamBuilderTray onResetFilters={clearAllFilters} />

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {state.gen !== null && (
            <button
              type="button"
              onClick={() => commitState({ ...state, gen: null })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#EA5D60] px-3 py-1 text-[12px] font-semibold text-white"
            >
              <span>Gen {getGenerationMeta(state.gen)?.roman ?? state.gen}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {state.types.map((t) => (
            <button
              key={`type-${t}`}
              type="button"
              onClick={() =>
                commitState({
                  ...state,
                  types: state.types.filter((x) => x !== t),
                })
              }
              style={{ backgroundColor: TYPE_THEME[t].badgeBg }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold text-white"
            >
              <span>{TYPE_THEME[t].label}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ))}

          {state.weaknesses.map((w) => (
            <button
              key={`weak-${w}`}
              type="button"
              onClick={() =>
                commitState({
                  ...state,
                  weaknesses: state.weaknesses.filter((x) => x !== w),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#17171B] px-3 py-1 text-[12px] font-semibold text-white"
            >
              <span>Weak: {TYPE_THEME[w].label}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ))}

          {state.heights.map((h) => (
            <button
              key={`height-${h}`}
              type="button"
              onClick={() =>
                commitState({
                  ...state,
                  heights: state.heights.filter((x) => x !== h),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F2] px-3 py-1 text-[12px] font-semibold text-[#17171B]"
            >
              <span className="capitalize">Height: {h}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ))}

          {state.weights.map((w) => (
            <button
              key={`weight-${w}`}
              type="button"
              onClick={() =>
                commitState({
                  ...state,
                  weights: state.weights.filter((x) => x !== w),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F2] px-3 py-1 text-[12px] font-semibold text-[#17171B]"
            >
              <span className="capitalize">Weight: {w}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ))}

          {(state.minId > 1 || state.maxId < catalogMaxId) && (
            <button
              type="button"
              onClick={() =>
                commitState({ ...state, minId: 1, maxId: catalogMaxId })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F2] px-3 py-1 text-[12px] font-semibold text-[#17171B] tabular-nums"
            >
              <span>
                #{state.minId}–{state.maxId}
              </span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-1 text-[12px] font-semibold text-[#EA5D60] hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results count + Favorites filter toggle */}
      <div className="mt-4 flex items-center justify-between gap-3 text-[12px] font-medium text-[#747476] tabular-nums">
        <span>
          Showing {visibleItems.length} of {filtered.length} Pokémon
        </span>

        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          aria-pressed={favoritesOnly}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
            favoritesOnly
              ? "bg-[#EA5D60] text-white"
              : "bg-[#F2F2F2] text-[#17171B] hover:bg-[#E5E5E7]"
          }`}
        >
          <Heart
            className={`h-3.5 w-3.5 ${favoritesOnly ? "fill-white" : "text-[#EA5D60]"}`}
            aria-hidden="true"
          />
          <span>Favorites ({favoriteIds.length})</span>
        </button>
      </div>

      {/* Card grid or empty state */}
      {filtered.length === 0 ? (
        <div className="mt-12 flex flex-col items-center rounded-[16px] bg-[#F2F2F2]/70 px-6 py-14 text-center">
          <p className="text-[18px] font-bold text-[#17171B]">
            No Pokémon found
          </p>
          <p className="mt-1.5 max-w-sm text-[14px] text-[#747476]">
            {favoritesOnly
              ? "Tap the heart on any Pokémon card to add it to your favorites."
              : "Try clearing some filters or searching by a different name or National Pokédex number."}
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-5 rounded-[10px] bg-[#EA5D60] px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-[#dc4f52]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-8 pt-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleItems.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                returnUrl={currentUrl}
              />
            ))}
          </div>

          {hasMore && (
            <div ref={sentinelRef} className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) =>
                    Math.min(filtered.length, prev + PAGE_SIZE)
                  )
                }
                className="rounded-[10px] bg-[#F2F2F2] px-6 py-3 text-[14px] font-semibold text-[#17171B] transition-colors hover:bg-[#E5E5E7]"
              >
                Load more ({filtered.length - visibleItems.length} remaining)
              </button>
            </div>
          )}
        </>
      )}

      <FilterSheet
        open={filterOpen}
        liveState={state}
        catalogMaxId={catalogMaxId}
        onOpenChange={setFilterOpen}
        onApply={commitState}
      />
    </div>
  );
}
