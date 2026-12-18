"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { SortMode } from "@/lib/filter";

interface SortSheetProps {
  open: boolean;
  value: SortMode;
  onOpenChange: (open: boolean) => void;
  onSelect: (mode: SortMode) => void;
}

const SORT_OPTIONS: { mode: SortMode; label: string }[] = [
  { mode: "id-asc", label: "Smallest number first" },
  { mode: "id-desc", label: "Highest number first" },
  { mode: "name-asc", label: "A-Z" },
  { mode: "name-desc", label: "Z-A" },
];

export function SortSheet({
  open,
  value,
  onOpenChange,
  onSelect,
}: SortSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]" />
        <Dialog.Content className="animate-sheet-up fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-lg rounded-t-[30px] bg-white px-7 pb-8 pt-4 shadow-2xl focus:outline-none md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:rounded-[24px] md:pt-7">
          <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#E5E5E7] md:hidden" />

          <Dialog.Title className="text-[26px] font-bold text-[#17171B]">
            Sort
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-[15px] leading-snug text-[#747476]">
            Sort Pokémons alphabetically or by National Pokédex number!
          </Dialog.Description>

          <div className="mt-6 flex flex-col gap-3.5">
            {SORT_OPTIONS.map((option) => {
              const active = option.mode === value;
              return (
                <button
                  key={option.mode}
                  type="button"
                  onClick={() => {
                    onSelect(option.mode);
                    onOpenChange(false);
                  }}
                  className={`w-full rounded-[10px] py-4 text-center text-[15px] font-medium transition-colors ${
                    active
                      ? "bg-[#EA5D60] text-white shadow-[0_8px_18px_-6px_rgba(234,93,96,0.55)]"
                      : "bg-[#F2F2F2] text-[#747476] hover:bg-[#E8E8EA] hover:text-[#17171B]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
