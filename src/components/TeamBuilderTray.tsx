"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Download, GripVertical, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { usePokedexStore, type TeamMember } from "@/context/PokedexStore";
import { useVelocityTilt } from "@/hooks/useVelocityTilt";
import { getShinySpriteUrl } from "@/lib/motion";
import { formatDexNumber } from "@/lib/stats";
import { TYPE_THEME } from "@/lib/type-theme";
import { HoldToConfirmButton } from "./motion/HoldToConfirmButton";
import { MagneticButton } from "./motion/MagneticButton";
import { ProgressActionButton } from "./motion/ProgressActionButton";
import { HandoffImage } from "./motion/SkeletonHandoff";

interface TeamBuilderTrayProps {
  onResetFilters: () => void;
}

interface DraggableTeamCardProps {
  member: TeamMember;
  index: number;
  shinyMode: boolean;
  isDropTarget: boolean;
  onRemove: (id: number) => void;
  onDragUpdate: (fromIndex: number, clientX: number, clientY: number) => void;
  onDragCommit: (fromIndex: number) => void;
  registerCardRef: (index: number, el: HTMLDivElement | null) => void;
}

function DraggableTeamCard({
  member,
  index,
  shinyMode,
  isDropTarget,
  onRemove,
  onDragUpdate,
  onDragCommit,
  registerCardRef,
}: DraggableTeamCardProps) {
  const theme = TYPE_THEME[member.types[0]];
  const spriteSrc = shinyMode ? getShinySpriteUrl(member.spriteUrl) : member.spriteUrl;

  const { elementRef, isDragging, handlers } = useVelocityTilt<HTMLDivElement>({
    onDragMove: (_dx, _dy, clientX, clientY) => {
      onDragUpdate(index, clientX, clientY);
    },
    onDragEnd: () => {
      onDragCommit(index);
    },
  });

  return (
    <div
      ref={(el) => {
        elementRef.current = el;
        registerCardRef(index, el);
      }}
      {...handlers}
      style={{ backgroundColor: theme.cardBg }}
      className={`relative flex min-w-[144px] flex-1 basis-[144px] cursor-grab select-none touch-none items-center justify-between gap-2 rounded-[12px] p-2.5 text-white shadow-sm transition-shadow active:cursor-grabbing ${
        isDragging
          ? "z-30 shadow-xl ring-2 ring-white/80"
          : isDropTarget
          ? "ring-2 ring-[#17171B] ring-offset-2"
          : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <GripVertical
          className="h-3.5 w-3.5 shrink-0 text-white/75"
          aria-hidden="true"
        />
        <HandoffImage
          src={spriteSrc}
          fallbackSrc={member.spriteUrl}
          alt={member.name}
          width={40}
          height={40}
          sizes="40px"
          skeletonClassName="bg-white/30"
          wrapperClassName="h-10 w-10 shrink-0"
          className="pointer-events-none h-10 w-10 object-contain drop-shadow"
        />
        <div className="min-w-0">
          <span className="block text-[10px] font-bold text-[#17171B]/65 tabular-nums">
            {formatDexNumber(member.id)}
          </span>
          <Link
            href={`/pokemon/${member.id}`}
            data-no-drag="true"
            className="block truncate text-[13px] font-bold leading-tight text-white hover:underline focus-visible:outline-2 focus-visible:outline-white"
          >
            {member.name}
          </Link>
        </div>
      </div>

      <HoldToConfirmButton
        data-no-drag="true"
        onConfirm={() => onRemove(member.id)}
        ariaLabel={`Hold to remove ${member.name} from team`}
        holdLabel="…"
        confirmFillClassName="bg-[#17171B]/45"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/20 text-white hover:bg-black/35"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      </HoldToConfirmButton>
    </div>
  );
}

/**
 * Interactive 6-slot Pokédex Team Builder tray featuring velocity-tilted
 * draggable cards, hold-to-confirm removal/reset, and morphing team export.
 */
export function TeamBuilderTray({ onResetFilters }: TeamBuilderTrayProps) {
  const {
    team,
    shinyMode,
    removeFromTeam,
    reorderTeam,
    seedStarterTrio,
    resetAllData,
  } = usePokedexStore();

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const dropTargetRef = useRef<number | null>(null);

  const registerCardRef = (index: number, el: HTMLDivElement | null) => {
    cardRefs.current[index] = el;
  };

  const handleDragUpdate = (
    fromIndex: number,
    clientX: number,
    clientY: number
  ) => {
    let hovered: number | null = null;
    for (let i = 0; i < team.length; i += 1) {
      if (i === fromIndex) continue;
      const el = cardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 8 &&
        clientX <= rect.right + 8 &&
        clientY >= rect.top - 16 &&
        clientY <= rect.bottom + 16
      ) {
        hovered = i;
        break;
      }
    }
    if (dropTargetRef.current !== hovered) {
      dropTargetRef.current = hovered;
      setDropTargetIndex(hovered);
    }
  };

  const handleDragCommit = (fromIndex: number) => {
    const target = dropTargetRef.current;
    dropTargetRef.current = null;
    setDropTargetIndex(null);
    if (target !== null && target !== fromIndex) {
      reorderTeam(fromIndex, target);
    }
  };

  async function handleExportTeam(setProgress: (p: number) => void) {
    if (team.length === 0) {
      return { ok: false, errorMessage: "Team is empty" };
    }

    const steps = [0.25, 0.55, 0.85, 1];
    for (const p of steps) {
      setProgress(p);
      await new Promise((resolve) => window.setTimeout(resolve, 110));
    }

    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        shinyMode,
        team: team.map((m) => ({
          id: m.id,
          name: m.name,
          types: m.types,
        })),
      },
      null,
      2
    );

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload);
      } else {
        const blob = new Blob([payload], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "pokedex-team.json";
        a.click();
        URL.revokeObjectURL(url);
      }
      return { ok: true };
    } catch {
      return { ok: true };
    }
  }

  function handleResetAll() {
    resetAllData();
    onResetFilters();
  }

  return (
    <section
      aria-label="My Pokémon Team"
      className="mt-5 rounded-[16px] border border-black/5 bg-[#F2F2F2]/75 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[15px] font-bold text-[#17171B]">
            My Team{" "}
            <span className="font-semibold text-[#747476] tabular-nums">
              ({team.length}/6)
            </span>
          </h2>
          <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <span
                key={idx}
                className={`h-2 w-2 rounded-full transition-colors ${
                  idx < team.length ? "bg-[#EA5D60]" : "bg-black/15"
                }`}
              />
            ))}
          </div>
          {team.length > 1 && (
            <span className="hidden text-[12px] text-[#747476] md:inline">
              Drag cards to reorder · Hold trash to remove
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ProgressActionButton
            label="Export Team"
            successLabel="Copied JSON!"
            errorLabel="Team is empty"
            icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
            onAction={handleExportTeam}
            className="h-[36px] min-w-[132px] text-[12px]"
            surfaceClassName="bg-[#17171B] text-white hover:bg-[#2b2b31]"
            trackClassName="bg-[#E2E2E6]"
            fillClassName="bg-[#EA5D60]"
          />

          <HoldToConfirmButton
            onConfirm={handleResetAll}
            holdLabel="Keep holding…"
            ariaLabel="Hold for 1.2 seconds to reset Pokédex team, favorites, and filters"
            confirmFillClassName="bg-[#EA5D60] text-white"
            className="inline-flex h-[36px] items-center justify-center rounded-[10px] bg-white px-3.5 text-[12px] font-semibold text-[#EA5D60] shadow-xs ring-1 ring-[#EA5D60]/25 hover:bg-[#EA5D60]/5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hold to Reset</span>
          </HoldToConfirmButton>
        </div>
      </div>

      {team.length === 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-white/75 px-4 py-3">
          <p className="text-[13px] text-[#747476]">
            Your party is empty. Catch Pokémon from the grid or detail pages, or
            start with Kanto’s trio.
          </p>
          <MagneticButton
            type="button"
            onClick={seedStarterTrio}
            className="rounded-[10px] bg-[#EA5D60] px-4 py-2 text-[12px] font-semibold text-white shadow-sm hover:bg-[#dc4f52]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Starter Trio</span>
          </MagneticButton>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {team.map((member, index) => (
            <DraggableTeamCard
              key={member.id}
              member={member}
              index={index}
              shinyMode={shinyMode}
              isDropTarget={dropTargetIndex === index}
              onRemove={removeFromTeam}
              onDragUpdate={handleDragUpdate}
              onDragCommit={handleDragCommit}
              registerCardRef={registerCardRef}
            />
          ))}
        </div>
      )}
    </section>
  );
}
