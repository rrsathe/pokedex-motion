"use client";

import { useMagnetic } from "@/hooks/useMagnetic";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  maxOffset?: number;
  innerMultiplier?: number;
  innerClassName?: string;
}

/**
 * Primary CTA button with cursor-attracted spring translation and amplified
 * inner label/icon parallax depth. Disabled automatically on coarse pointers.
 */
export function MagneticButton({
  children,
  maxOffset = 8,
  innerMultiplier = 1.4,
  innerClassName = "",
  className = "",
  disabled,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticButtonProps) {
  const { containerRef, innerRef, handlers } = useMagnetic<
    HTMLButtonElement,
    HTMLSpanElement
  >({
    maxOffset,
    innerMultiplier,
    disabled,
  });

  return (
    <button
      ref={containerRef}
      disabled={disabled}
      onPointerEnter={(e) => {
        handlers.onPointerEnter();
        onPointerEnter?.(e);
      }}
      onPointerMove={(e) => {
        handlers.onPointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handlers.onPointerLeave();
        onPointerLeave?.(e);
      }}
      className={`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17171B] ${className}`}
      {...rest}
    >
      <span
        ref={innerRef}
        className={`pointer-events-none inline-flex items-center justify-center gap-2 ${innerClassName}`}
      >
        {children}
      </span>
    </button>
  );
}
