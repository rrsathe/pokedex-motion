"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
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
import type { PokemonListItem } from "@/types/pokedex";
import { FilterSheet } from "./FilterSheet";
import { PokedexHeader } from "./PokedexHeader";
import { PokemonCard } from "./PokemonCard";
import { SortSheet } from "./SortSheet";

interface PokedexBrowserProps {
  items: PokemonListItem[];
  catalogMaxId: number;
}

const PAGE_SIZE = 48;

export function PokedexBrowser({ items, catalogMaxId }: PokedexBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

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
  const [sortOpen, setSortOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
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

  const filtered = useMemo(
    () => applyFiltersAndSort(items, state),
    [items, state]
  );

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

  function clearAllFilters() {
    setSearchOverride(null);
    commitState(createDefaultFilterState(catalogMaxId));
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 pb-16 sm:px-8">
      <PokedexHeader
        activeGen={state.gen}
        hasCustomSort={state.sort !== "id-asc"}
        activeFilterCount={activeFilterCount}
        onOpenSort={() => setSortOpen(true)}
        onOpenFilter={() => setFilterOpen(true)}
      />

      {/* Search bar */}
      <div className="relative mt-2">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#747476]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) =>
            setSearchOverride({ base: state.q, value: e.target.value })
          }
          placeholder="What Pokémon are you looking for?"
          aria-label="Search Pokémon by name or National Pokédex number"
          className="h-[52px] w-full rounded-[10px] bg-[#F2F2F2] pl-11 pr-11 text-[15px] text-[#17171B] placeholder:text-[#747476] focus:outline-none focus:ring-2 focus:ring-[#EA5D60]/40"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => {
              setSearchOverride(null);
              commitState({ ...state, q: "" });
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#747476] hover:bg-black/5 hover:text-[#17171B]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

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

      {/* Results count */}
      <div className="mt-4 flex items-center justify-between text-[12px] font-medium text-[#747476] tabular-nums">
        <span>
          Showing {visibleItems.length} of {filtered.length} Pokémon
        </span>
      </div>

      {/* Card grid or empty state */}
      {filtered.length === 0 ? (
        <div className="mt-12 flex flex-col items-center rounded-[16px] bg-[#F2F2F2]/70 px-6 py-14 text-center">
          <p className="text-[18px] font-bold text-[#17171B]">
            No Pokémon found
          </p>
          <p className="mt-1.5 max-w-sm text-[14px] text-[#747476]">
            Try clearing some filters or searching by a different name or
            National Pokédex number.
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

      <SortSheet
        open={sortOpen}
        value={state.sort}
        onOpenChange={setSortOpen}
        onSelect={(sort) => commitState({ ...state, sort })}
      />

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
