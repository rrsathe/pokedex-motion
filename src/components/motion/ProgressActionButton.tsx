"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import { clamp, stepSpring, type SpringState } from "@/lib/motion";

export interface ProgressActionResult {
  ok: boolean;
  errorMessage?: string;
}

interface ProgressActionButtonProps {
  label: string;
  successLabel?: string;
  errorLabel?: string;
  icon?: React.ReactNode;
  onAction: (
    setProgress: (progress: number) => void
  ) => Promise<ProgressActionResult>;
  className?: string;
  surfaceClassName?: string;
  trackClassName?: string;
  fillClassName?: string;
}

const MORPH_SPRING = {
  stiffness: 380,
  damping: 26,
  restDelta: 0.005,
  restSpeed: 0.01,
};

/**
 * Action button that morphs into a thin horizontal progress bar via GPU
 * clip-path, animates fill with scaleX, shows confirmation or shakes on error,
 * and morphs back cleanly while locking out duplicate clicks (aria-busy).
 */
export function ProgressActionButton({
  label,
  successLabel = "Done!",
  errorLabel = "Failed",
  icon,
  onAction,
  className = "",
  surfaceClassName = "bg-[#EA5D60] text-white",
  trackClassName = "bg-[#F2F2F2]",
  fillClassName = "bg-[#EA5D60]",
}: ProgressActionButtonProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState<"idle" | "progress" | "success" | "error">(
    "idle"
  );
  const [errorText, setErrorText] = useState(errorLabel);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const surfaceRef = useRef<HTMLSpanElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);

  const morphTargetRef = useRef(0);
  const morphSpringRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const fillTargetRef = useRef(0);
  const fillValueRef = useRef(0);
  const shakeStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const applyVisuals = useCallback(
    (morph: number, fill: number, shakeX: number) => {
      if (surfaceRef.current) {
        if (prefersReducedMotion) {
          surfaceRef.current.style.clipPath = "";
        } else {
          const vInset = morph * 36;
          const radius = 10 + morph * 989;
          surfaceRef.current.style.clipPath = `inset(${vInset.toFixed(2)}% 0% ${vInset.toFixed(2)}% 0% round ${radius.toFixed(1)}px)`;
        }
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${fill.toFixed(4)})`;
      }
      if (buttonRef.current) {
        buttonRef.current.style.transform =
          Math.abs(shakeX) > 0.05 ? `translate3d(${shakeX.toFixed(2)}px, 0, 0)` : "";
      }
    },
    [prefersReducedMotion]
  );

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const mStep = prefersReducedMotion
        ? { value: morphTargetRef.current, velocity: 0, atRest: true }
        : stepSpring(
            morphSpringRef.current,
            morphTargetRef.current,
            dtSec,
            MORPH_SPRING
          );
      morphSpringRef.current = { value: mStep.value, velocity: mStep.velocity };

      // Smoothly interpolate fill toward target
      const diff = fillTargetRef.current - fillValueRef.current;
      fillValueRef.current =
        Math.abs(diff) < 0.005
          ? fillTargetRef.current
          : fillValueRef.current + diff * Math.min(1, dtSec * 14);

      let shakeX = 0;
      let shaking = false;
      if (shakeStartRef.current !== null && !prefersReducedMotion) {
        const elapsed = (now - shakeStartRef.current) / 1000;
        if (elapsed < 0.42) {
          shaking = true;
          shakeX = Math.sin(elapsed * 44) * Math.exp(-elapsed * 6.5) * 6;
        } else {
          shakeStartRef.current = null;
        }
      }

      applyVisuals(mStep.value, fillValueRef.current, shakeX);

      const fillAtRest = Math.abs(fillTargetRef.current - fillValueRef.current) < 0.005;
      if (mStep.atRest && fillAtRest && !shaking) {
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyVisuals, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleClick = async () => {
    if (status !== "idle") return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    setStatus("progress");
    morphTargetRef.current = 1;
    fillValueRef.current = 0;
    fillTargetRef.current = 0.08;
    wakeLoop();

    try {
      const result = await onAction((progress) => {
        fillTargetRef.current = clamp(progress, 0, 1);
        wakeLoop();
      });

      if (result.ok) {
        fillTargetRef.current = 1;
        morphTargetRef.current = 0;
        setStatus("success");
        wakeLoop();

        resetTimerRef.current = window.setTimeout(() => {
          fillTargetRef.current = 0;
          fillValueRef.current = 0;
          setStatus("idle");
        }, 1100);
      } else {
        setErrorText(result.errorMessage || errorLabel);
        fillTargetRef.current = 0;
        fillValueRef.current = 0;
        morphTargetRef.current = 0;
        shakeStartRef.current = performance.now();
        setStatus("error");
        wakeLoop();

        resetTimerRef.current = window.setTimeout(() => {
          setStatus("idle");
        }, 1400);
      }
    } catch {
      setErrorText(errorLabel);
      fillTargetRef.current = 0;
      fillValueRef.current = 0;
      morphTargetRef.current = 0;
      shakeStartRef.current = performance.now();
      setStatus("error");
      wakeLoop();

      resetTimerRef.current = window.setTimeout(() => {
        setStatus("idle");
      }, 1400);
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-busy={status === "progress"}
      disabled={status === "progress"}
      className={`relative inline-flex h-[42px] min-w-[144px] select-none items-center justify-center rounded-[10px] px-4 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17171B] ${className}`}
    >
      {/* Morphing surface layer */}
      <span
        ref={surfaceRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[10px] transition-opacity duration-150 ${
          status === "progress" ? trackClassName : surfaceClassName
        }`}
      >
        {/* Progress fill inside morphed track */}
        <span
          ref={fillRef}
          style={{ transform: "scaleX(0)" }}
          className={`pointer-events-none absolute inset-0 origin-left ${fillClassName} ${
            status === "progress" ? "opacity-100" : "opacity-0"
          }`}
        />
      </span>

      {/* Idle label */}
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-opacity duration-100 ${
          status === "idle"
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        } ${surfaceClassName.includes("text-white") ? "text-white" : ""}`}
      >
        {icon}
        <span>{label}</span>
      </span>

      {/* Success / Error overlays */}
      {status === "success" && (
        <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-1.5 text-white">
          <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          <span>{successLabel}</span>
        </span>
      )}

      {status === "error" && (
        <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center gap-1.5 text-white">
          <AlertCircle className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          <span className="truncate px-2">{errorText}</span>
        </span>
      )}
    </button>
  );
}
