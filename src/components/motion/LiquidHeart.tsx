"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import { clamp, stepSpring, type SpringState } from "@/lib/motion";

interface LiquidHeartProps {
  active: boolean;
  onToggle: () => void;
  idSuffix: string | number;
  label: string;
  size?: number;
  variant?: "card" | "hero";
  className?: string;
}

const HEART_PATH =
  "M16 27.6C16 27.6 4.5 20.1 4.5 11.6C4.5 7.7 7.6 4.7 11.4 4.7C13.6 4.7 15.1 5.8 16 7.4C16.9 5.8 18.4 4.7 20.6 4.7C24.4 4.7 27.5 7.7 27.5 11.6C27.5 20.1 16 27.6 16 27.6Z";

const FILL_SPRING = {
  stiffness: 220,
  damping: 20,
  restDelta: 0.003,
  restSpeed: 0.005,
};

const POP_SPRING = {
  stiffness: 420,
  damping: 16,
  restDelta: 0.003,
  restSpeed: 0.01,
};

function buildWavePath(
  baseY: number,
  amplitude: number,
  phase: number,
  wavelength = 22
): string {
  const xStart = 0;
  const xEnd = 32;
  const steps = 16;
  const parts: string[] = [`M ${xStart} 34`, `L ${xStart} ${baseY.toFixed(2)}`];
  for (let i = 0; i <= steps; i += 1) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const y = baseY + Math.sin((x / wavelength) * Math.PI * 2 + phase) * amplitude;
    parts.push(`L ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  parts.push(`L ${xEnd} 34`, "Z");
  return parts.join(" ");
}

/**
 * Favorite heart toggle with instance-unique SVG <clipPath> and a rising,
 * sloshing liquid wave that settles flat with a crisp outline scale pop.
 */
export function LiquidHeart({
  active,
  onToggle,
  idSuffix,
  label,
  size = 22,
  variant = "card",
  className = "",
}: LiquidHeartProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `heart-clip-${idSuffix}-${uid}`;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const backWaveRef = useRef<SVGPathElement | null>(null);
  const frontWaveRef = useRef<SVGPathElement | null>(null);

  const fillSpringRef = useRef<SpringState>({ value: active ? 1 : 0, velocity: 0 });
  const popSpringRef = useRef<SpringState>({ value: 1, velocity: 0 });
  const targetFillRef = useRef(active ? 1 : 0);
  const sloshAmpRef = useRef(0);
  const phaseRef = useRef(0);
  const impactTriggeredRef = useRef(active);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  const applyWaveVisuals = useCallback(
    (fill: number, amp: number, phase: number, scale: number) => {
      const f = clamp(fill, 0, 1);
      // y=31 is empty (below heart bottom 27.6), y=2 is full (above heart top 4.7)
      const baseY = 31 - f * 29;
      if (backWaveRef.current) {
        backWaveRef.current.setAttribute(
          "d",
          buildWavePath(baseY - 0.6, amp * 0.75, phase + 1.8)
        );
      }
      if (frontWaveRef.current) {
        frontWaveRef.current.setAttribute(
          "d",
          buildWavePath(baseY, amp, phase)
        );
      }
      if (svgRef.current) {
        svgRef.current.style.transform =
          scale === 1 ? "" : `scale(${scale.toFixed(4)})`;
      }
    },
    []
  );

  useEffect(() => {
    const nextTarget = active ? 1 : 0;
    targetFillRef.current = nextTarget;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      fillSpringRef.current = { value: nextTarget, velocity: 0 };
      applyWaveVisuals(nextTarget, 0, 0, 1);
      return;
    }

    if (prefersReducedMotion) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      fillSpringRef.current = { value: nextTarget, velocity: 0 };
      popSpringRef.current = { value: 1, velocity: 0 };
      sloshAmpRef.current = 0;
      applyWaveVisuals(nextTarget, 0, 0, 1);
      return;
    }

    if (active) {
      sloshAmpRef.current = 3.2;
      impactTriggeredRef.current = false;
    } else {
      sloshAmpRef.current = 1.4;
      popSpringRef.current = { value: 0.9, velocity: 0 };
    }

    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const fStep = stepSpring(
        fillSpringRef.current,
        targetFillRef.current,
        dtSec,
        FILL_SPRING
      );
      fillSpringRef.current = { value: fStep.value, velocity: fStep.velocity };

      if (
        targetFillRef.current === 1 &&
        !impactTriggeredRef.current &&
        fStep.value >= 0.92
      ) {
        impactTriggeredRef.current = true;
        popSpringRef.current = { value: 1.24, velocity: 0 };
      }

      const pStep = stepSpring(popSpringRef.current, 1, dtSec, POP_SPRING);
      popSpringRef.current = { value: pStep.value, velocity: pStep.velocity };

      phaseRef.current += dtSec * 12.5;
      sloshAmpRef.current *= Math.exp(-3.2 * dtSec);
      if (sloshAmpRef.current < 0.04) sloshAmpRef.current = 0;

      applyWaveVisuals(
        fStep.value,
        sloshAmpRef.current,
        phaseRef.current,
        pStep.value
      );

      if (fStep.atRest && pStep.atRest && sloshAmpRef.current === 0) {
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [active, applyWaveVisuals, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const surfaceClass =
    variant === "hero"
      ? "bg-white/15 hover:bg-white/25 text-white"
      : "bg-black/15 hover:bg-black/25 text-white";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-pressed={active}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-[2px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${surfaceClass} ${className}`}
    >
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={HEART_PATH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <path
            ref={backWaveRef}
            fill="#FF9AA2"
            fillOpacity="0.65"
            d={buildWavePath(active ? 2 : 31, 0, 0)}
          />
          <path
            ref={frontWaveRef}
            fill="#EA5D60"
            d={buildWavePath(active ? 2 : 31, 0, 0)}
          />
        </g>

        <path
          d={HEART_PATH}
          stroke={active ? "#FFFFFF" : "rgba(255,255,255,0.88)"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
