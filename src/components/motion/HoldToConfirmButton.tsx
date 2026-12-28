"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import { clamp, stepSpring, type SpringState } from "@/lib/motion";

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  durationMs?: number;
  drainMs?: number;
  children: React.ReactNode;
  holdLabel?: string;
  confirmFillClassName?: string;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  "data-no-drag"?: string;
}

const PULSE_SPRING = {
  stiffness: 420,
  damping: 20,
  restDelta: 0.002,
  restSpeed: 0.01,
};

/**
 * Destructive-action button requiring a sustained 1200ms pointer or Space/Enter
 * hold, with fast ~300ms ease-out drain on early release and haptic-style pulse.
 */
export function HoldToConfirmButton({
  onConfirm,
  durationMs = 1200,
  drainMs = 300,
  children,
  holdLabel,
  confirmFillClassName = "bg-[#EA5D60]/25",
  className = "",
  ariaLabel,
  disabled = false,
  "data-no-drag": dataNoDrag,
}: HoldToConfirmButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isHolding, setIsHolding] = useState(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);

  const modeRef = useRef<"idle" | "filling" | "draining">("idle");
  const progressRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const keyHeldRef = useRef(false);
  const suppressClickRef = useRef(false);

  const scaleSpringRef = useRef<SpringState>({ value: 1, velocity: 0 });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const applyVisuals = useCallback(
    (progress: number, scale: number) => {
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (buttonRef.current) {
        buttonRef.current.style.transform =
          scale === 1 ? "" : `scale(${scale.toFixed(4)})`;
      }
    },
    []
  );

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    if (fillRef.current) {
      fillRef.current.style.willChange = "transform";
    }

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtMs = Math.min(64, Math.max(1, now - prev));
      const dtSec = dtMs / 1000;

      if (modeRef.current === "filling") {
        progressRef.current = clamp(progressRef.current + dtMs / durationMs, 0, 1);
        if (progressRef.current >= 1) {
          modeRef.current = "idle";
          progressRef.current = 0;
          pointerIdRef.current = null;
          keyHeldRef.current = false;
          suppressClickRef.current = true;
          setIsHolding(false);

          if (!prefersReducedMotion) {
            scaleSpringRef.current = { value: 0.96, velocity: -1.4 };
          }
          onConfirm();
        }
      } else if (modeRef.current === "draining") {
        // Cubic ease-out feel while draining rapidly back to 0%
        const drainRate = 1 / Math.max(50, drainMs);
        const speedFactor = 0.65 + 0.75 * (1 - progressRef.current);
        progressRef.current = clamp(
          progressRef.current - dtMs * drainRate * speedFactor,
          0,
          1
        );
        if (progressRef.current <= 0) {
          modeRef.current = "idle";
          progressRef.current = 0;
        }
      }

      const scaleStep = prefersReducedMotion
        ? { value: 1, velocity: 0, atRest: true }
        : stepSpring(scaleSpringRef.current, 1, dtSec, PULSE_SPRING);
      scaleSpringRef.current = {
        value: scaleStep.value,
        velocity: scaleStep.velocity,
      };

      applyVisuals(progressRef.current, scaleStep.value);

      if (modeRef.current === "idle" && scaleStep.atRest) {
        rafRef.current = null;
        if (fillRef.current) {
          fillRef.current.style.willChange = "auto";
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyVisuals, drainMs, durationMs, onConfirm, prefersReducedMotion]);

  const beginHold = useCallback(() => {
    if (disabled) return;
    suppressClickRef.current = false;
    modeRef.current = "filling";
    setIsHolding(true);
    startLoop();
  }, [disabled, startLoop]);

  const cancelHold = useCallback(() => {
    if (modeRef.current !== "filling") return;
    pointerIdRef.current = null;
    keyHeldRef.current = false;
    setIsHolding(false);
    modeRef.current = progressRef.current > 0 ? "draining" : "idle";
    if (modeRef.current === "draining") {
      startLoop();
    }
  }, [startLoop]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerIdRef.current = e.pointerId;
    beginHold();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (modeRef.current !== "filling" || pointerIdRef.current !== e.pointerId) {
      return;
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      cancelHold();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      if (e.key === " ") e.preventDefault();
      if (e.repeat || keyHeldRef.current) return;
      keyHeldRef.current = true;
      beginHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      if (e.key === " ") e.preventDefault();
      if (keyHeldRef.current) {
        cancelHold();
      }
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      data-no-drag={dataNoDrag}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={cancelHold}
      onClick={handleClick}
      className={`relative select-none touch-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA5D60] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        style={{ transform: "scaleX(0)" }}
        className={`pointer-events-none absolute inset-0 origin-left ${confirmFillClassName}`}
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {isHolding && holdLabel ? holdLabel : children}
      </span>
    </button>
  );
}
