"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Slider from "@radix-ui/react-slider";
import {
  createDefaultFilterState,
  type FilterState,
  type HeightBucket,
  type WeightBucket,
} from "@/lib/filter";
import { TYPE_THEME } from "@/lib/type-theme";
import { POKEMON_TYPES, type PokemonType } from "@/types/pokedex";
import { TypeIcon } from "./TypeIcon";

interface FilterSheetProps {
  open: boolean;
  liveState: FilterState;
  catalogMaxId: number;
  onOpenChange: (open: boolean) => void;
  onApply: (next: FilterState) => void;
}

const HEIGHT_OPTIONS: { key: HeightBucket; label: string; hint: string }[] = [
  { key: "short", label: "Short", hint: "< 1m" },
  { key: "medium", label: "Medium", hint: "1–2m" },
  { key: "tall", label: "Tall", hint: "> 2m" },
];

const WEIGHT_OPTIONS: { key: WeightBucket; label: string; hint: string }[] = [
  { key: "light", label: "Light", hint: "< 20kg" },
  { key: "medium", label: "Medium", hint: "20–100kg" },
  { key: "heavy", label: "Heavy", hint: "> 100kg" },
];

function toggleItem<T>(list: readonly T[], item: T): T[] {
  return list.includes(item)
    ? list.filter((x) => x !== item)
    : [...list, item];
}

export function FilterSheet({
  open,
  liveState,
  catalogMaxId,
  onOpenChange,
  onApply,
}: FilterSheetProps) {
  const [draft, setDraft] = useState<FilterState>(liveState);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(liveState);
    }
    onOpenChange(nextOpen);
  }

  function toggleType(type: PokemonType) {
    setDraft((prev) => {
      if (prev.types.includes(type)) {
        return { ...prev, types: prev.types.filter((t) => t !== type) };
      }
      if (prev.types.length >= 2) {
        return prev;
      }
      return { ...prev, types: [...prev.types, type] };
    });
  }

  function handleReset() {
    const clean = createDefaultFilterState(catalogMaxId);
    setDraft((prev) => ({
      ...clean,
      q: prev.q,
      sort: prev.sort,
    }));
  }

  function handleApply() {
    onApply(draft);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]" />
        <Dialog.Content className="animate-sheet-up fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-h-[88vh] w-full max-w-xl flex-col rounded-t-[30px] bg-white shadow-2xl focus:outline-none md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:rounded-[24px]">
          <div className="px-7 pt-4 md:pt-7">
            <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-[#E5E5E7] md:hidden" />
            <Dialog.Title className="text-[26px] font-bold text-[#17171B]">
              Filters
            </Dialog.Title>
            <Dialog.Description className="mt-1 text-[15px] leading-snug text-[#747476]">
              Use advanced search to explore Pokémon by type, weakness, height
              and more!
            </Dialog.Description>
          </div>

          <div className="mt-5 flex-1 space-y-6 overflow-y-auto px-7 pb-4">
            {/* Types */}
            <section>
              <div className="flex items-baseline justify-between">
                <h3 className="text-[16px] font-bold text-[#17171B]">Types</h3>
                {draft.types.length >= 2 && (
                  <span className="text-[12px] font-medium text-[#EA5D60]">
                    Max 2 types selected
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {POKEMON_TYPES.map((type) => {
                  const active = draft.types.includes(type);
                  const theme = TYPE_THEME[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleType(type)}
                      aria-label={theme.label}
                      aria-pressed={active}
                      title={theme.label}
                      style={active ? { backgroundColor: theme.badgeBg } : undefined}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                        active
                          ? "text-white shadow-sm ring-2 ring-offset-2 ring-[#17171B]/20"
                          : "bg-[#F2F2F2] text-[#747476] hover:bg-[#E5E5E7]"
                      }`}
                    >
                      <TypeIcon type={type} className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Weaknesses */}
            <section>
              <h3 className="text-[16px] font-bold text-[#17171B]">
                Weaknesses
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {POKEMON_TYPES.map((type) => {
                  const active = draft.weaknesses.includes(type);
                  const theme = TYPE_THEME[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          weaknesses: toggleItem(prev.weaknesses, type),
                        }))
                      }
                      aria-label={`Weak to ${theme.label}`}
                      aria-pressed={active}
                      title={theme.label}
                      style={active ? { backgroundColor: theme.badgeBg } : undefined}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                        active
                          ? "text-white shadow-sm ring-2 ring-offset-2 ring-[#17171B]/20"
                          : "bg-[#F2F2F2] text-[#747476] hover:bg-[#E5E5E7]"
                      }`}
                    >
                      <TypeIcon type={type} className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Heights */}
            <section>
              <h3 className="text-[16px] font-bold text-[#17171B]">Heights</h3>
              <div className="mt-3 flex flex-wrap gap-4">
                {HEIGHT_OPTIONS.map((opt) => {
                  const active = draft.heights.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          heights: toggleItem(prev.heights, opt.key),
                        }))
                      }
                      aria-pressed={active}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                          active
                            ? "bg-[#FFC567] text-white shadow-sm"
                            : "bg-[#F2F2F2] text-[#747476] hover:bg-[#E5E5E7]"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className={
                            opt.key === "short"
                              ? "h-4 w-4"
                              : opt.key === "medium"
                              ? "h-5 w-5"
                              : "h-6 w-6"
                          }
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="6" r="2.2" />
                          <path d="M9 10.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V15h-1.5v5h-3v-5H9v-4.5z" />
                        </svg>
                      </span>
                      <span className="text-[11px] font-medium text-[#747476]">
                        {opt.label} ({opt.hint})
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Weights */}
            <section>
              <h3 className="text-[16px] font-bold text-[#17171B]">Weights</h3>
              <div className="mt-3 flex flex-wrap gap-4">
                {WEIGHT_OPTIONS.map((opt) => {
                  const active = draft.weights.includes(opt.key);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          weights: toggleItem(prev.weights, opt.key),
                        }))
                      }
                      aria-pressed={active}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                          active
                            ? "bg-[#99C24D] text-white shadow-sm"
                            : "bg-[#F2F2F2] text-[#747476] hover:bg-[#E5E5E7]"
                        }`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className={
                            opt.key === "light"
                              ? "h-4 w-4"
                              : opt.key === "medium"
                              ? "h-5 w-5"
                              : "h-6 w-6"
                          }
                          aria-hidden="true"
                        >
                          <path d="M9 6a3 3 0 0 1 6 0h2.5l1.5 13H5L6.5 6H9zm1.5 0h3a1.5 1.5 0 0 0-3 0z" />
                        </svg>
                      </span>
                      <span className="text-[11px] font-medium text-[#747476]">
                        {opt.label} ({opt.hint})
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Number Range */}
            <section>
              <h3 className="text-[16px] font-bold text-[#17171B]">
                Number Range
              </h3>
              <div className="mt-5 px-2">
                <Slider.Root
                  className="relative flex h-6 w-full touch-none select-none items-center"
                  min={1}
                  max={catalogMaxId}
                  step={1}
                  value={[draft.minId, draft.maxId]}
                  onValueChange={([minId, maxId]) =>
                    setDraft((prev) => ({
                      ...prev,
                      minId: Math.min(minId, maxId),
                      maxId: Math.max(minId, maxId),
                    }))
                  }
                >
                  <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-[#F2F2F2]">
                    <Slider.Range className="absolute h-full rounded-full bg-[#EA5D60]" />
                  </Slider.Track>
                  <Slider.Thumb
                    aria-label="Minimum Pokédex number"
                    className="block h-5 w-5 cursor-grab rounded-full border-4 border-[#EA5D60] bg-white shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA5D60]/40 active:cursor-grabbing"
                  />
                  <Slider.Thumb
                    aria-label="Maximum Pokédex number"
                    className="block h-5 w-5 cursor-grab rounded-full border-4 border-[#EA5D60] bg-white shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA5D60]/40 active:cursor-grabbing"
                  />
                </Slider.Root>
                <div className="mt-2 flex items-center justify-between text-[12px] font-medium text-[#747476] tabular-nums">
                  <span>{draft.minId}</span>
                  <span>{draft.maxId}</span>
                </div>
              </div>
            </section>
          </div>

          <div className="flex gap-3.5 border-t border-[#F2F2F2] bg-white px-7 py-5 md:rounded-b-[24px]">
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 rounded-[10px] bg-[#F2F2F2] py-3.5 text-[15px] font-medium text-[#747476] transition-colors hover:bg-[#E5E5E7] hover:text-[#17171B]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 rounded-[10px] bg-[#EA5D60] py-3.5 text-[15px] font-medium text-white shadow-[0_8px_18px_-6px_rgba(234,93,96,0.55)] transition-colors hover:bg-[#dc4f52]"
            >
              Apply
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
