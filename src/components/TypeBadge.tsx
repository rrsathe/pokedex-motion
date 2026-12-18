import { TYPE_THEME } from "@/lib/type-theme";
import type { PokemonType } from "@/types/pokedex";
import { TypeIcon } from "./TypeIcon";

interface TypeBadgeProps {
  type: PokemonType;
  variant?: "pill" | "square";
  className?: string;
}

export function TypeBadge({
  type,
  variant = "pill",
  className = "",
}: TypeBadgeProps) {
  const theme = TYPE_THEME[type];

  if (variant === "square") {
    return (
      <span
        title={theme.label}
        aria-label={theme.label}
        style={{ backgroundColor: theme.badgeBg }}
        className={`inline-flex h-7 w-7 items-center justify-center rounded-[5px] text-white shadow-xs ${className}`}
      >
        <TypeIcon type={type} className="h-3.5 w-3.5" />
      </span>
    );
  }

  return (
    <span
      style={{ backgroundColor: theme.badgeBg }}
      className={`inline-flex items-center gap-1.5 rounded-[4px] px-2 py-1 text-[12px] font-medium leading-none text-white ${className}`}
    >
      <TypeIcon type={type} className="h-3 w-3 shrink-0" />
      <span>{theme.label}</span>
    </span>
  );
}
