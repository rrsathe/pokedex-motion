"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import {
  computeSquashFromVelocity,
  stepSpring,
  type SpringState,
} from "@/lib/motion";

interface SquashToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  icon?: React.ReactNode;
  size?: "sm" | "md";
  variant?: "light" | "hero";
  className?: string;
}

const TOGGLE_SPRING = {
  stiffness: 380,
  damping: 21,
  restDelta: 0.05,
  restSpeed: 0.05,
};

/**
 * Spring-driven switch whose circular knob stretches horizontally (up to 1.35x)
 * and squashes vertically (down to 0.85x) proportional to instantaneous travel velocity.
 */
export function SquashToggle({
  checked,
  onChange,
  label,
  icon,
  size = "md",
  variant = "light",
  className = "",
}: SquashToggleProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const travelPx = size === "sm" ? 18 : 22;

  const knobRef = useRef<HTMLSpanElement | null>(null);
  const springRef = useRef<SpringState>({
    value: checked ? travelPx : 0,
    velocity: 0,
  });
  const targetRef = useRef<number>(checked ? travelPx : 0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const nextTarget = checked ? travelPx : 0;
    targetRef.current = nextTarget;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      springRef.current = { value: nextTarget, velocity: 0 };
      if (knobRef.current) {
        knobRef.current.style.transform = `translate3d(${nextTarget}px, 0, 0) scale(1, 1)`;
      }
      return;
    }

    if (prefersReducedMotion) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      springRef.current = { value: nextTarget, velocity: 0 };
      if (knobRef.current) {
        knobRef.current.style.willChange = "auto";
        knobRef.current.style.transform = `translate3d(${nextTarget}px, 0, 0) scale(1, 1)`;
      }
      return;
    }

    if (rafRef.current !== null) return;
    lastTimeRef.current = null;
    if (knobRef.current) {
      knobRef.current.style.willChange = "transform";
    }

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const step = stepSpring(
        springRef.current,
        targetRef.current,
        dtSec,
        TOGGLE_SPRING
      );
      springRef.current = { value: step.value, velocity: step.velocity };

      const { scaleX, scaleY } = computeSquashFromVelocity(
        step.velocity,
        1.35,
        0.85,
        220
      );

      if (knobRef.current) {
        knobRef.current.style.transform = `translate3d(${step.value.toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      }

      if (step.atRest) {
        rafRef.current = null;
        if (knobRef.current) {
          knobRef.current.style.willChange = "auto";
          knobRef.current.style.transform = `translate3d(${targetRef.current}px, 0, 0) scale(1, 1)`;
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [checked, prefersReducedMotion, travelPx]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const trackDimensions =
    size === "sm" ? "h-6 w-[42px] p-[3px]" : "h-7 w-[50px] p-[3px]";
  const knobDimensions = size === "sm" ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]";

  const trackSurface =
    variant === "hero"
      ? checked
        ? "bg-[#FFD369]"
        : "bg-white/25"
      : checked
      ? "bg-[#EA5D60]"
      : "bg-[#E2E2E6]";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`group relative inline-flex shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        variant === "hero"
          ? "focus-visible:outline-white"
          : "focus-visible:outline-[#17171B]"
      } ${trackDimensions} ${trackSurface} ${className}`}
    >
      <span
        ref={knobRef}
        style={{
          transform: `translate3d(${checked ? travelPx : 0}px, 0, 0) scale(1, 1)`,
        }}
        className={`pointer-events-none inline-flex items-center justify-center rounded-full bg-white text-[#17171B] shadow-[0_2px_6px_rgba(0,0,0,0.2)] ${knobDimensions}`}
      >
        {icon}
      </span>
    </button>
  );
}
