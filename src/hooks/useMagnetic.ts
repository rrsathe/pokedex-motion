"use client";

import { useCallback, useEffect, useRef } from "react";
import { clamp, stepSpring, type SpringState } from "@/lib/motion";
import {
  useIsCoarsePointer,
  usePrefersReducedMotion,
} from "./useMotionPreferences";

interface UseMagneticOptions {
  maxOffset?: number;
  innerMultiplier?: number;
  disabled?: boolean;
}

const MAGNETIC_SPRING = {
  stiffness: 260,
  damping: 16,
  restDelta: 0.05,
  restSpeed: 0.05,
};

/**
 * Adds cursor-attracted magnetic translation to a container and an amplified
 * parallax translation to its inner label/icon, disabled on coarse pointers
 * and when prefers-reduced-motion is enabled.
 */
export function useMagnetic<
  TContainer extends HTMLElement = HTMLElement,
  TInner extends HTMLElement = HTMLElement,
>(options?: UseMagneticOptions) {
  const maxOffset = options?.maxOffset ?? 8;
  const innerMultiplier = options?.innerMultiplier ?? 1.4;
  const prefersReducedMotion = usePrefersReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();
  const isDisabled = Boolean(
    options?.disabled || prefersReducedMotion || isCoarsePointer
  );

  const containerRef = useRef<TContainer | null>(null);
  const innerRef = useRef<TInner | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const targetRef = useRef({ cx: 0, cy: 0, ix: 0, iy: 0 });
  const springsRef = useRef<{
    cx: SpringState;
    cy: SpringState;
    ix: SpringState;
    iy: SpringState;
  }>({
    cx: { value: 0, velocity: 0 },
    cy: { value: 0, velocity: 0 },
    ix: { value: 0, velocity: 0 },
    iy: { value: 0, velocity: 0 },
  });

  const applyTransforms = useCallback((cx: number, cy: number, ix: number, iy: number) => {
    if (containerRef.current) {
      containerRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
    }
    if (innerRef.current) {
      innerRef.current.style.transform = `translate3d(${ix.toFixed(2)}px, ${iy.toFixed(2)}px, 0)`;
    }
  }, []);

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    if (containerRef.current) {
      containerRef.current.style.willChange = "transform";
    }
    if (innerRef.current) {
      innerRef.current.style.willChange = "transform";
    }

    const tick = (now: number) => {
      const prevTime = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prevTime) / 1000));

      const s = springsRef.current;
      const t = targetRef.current;

      const rCx = stepSpring(s.cx, t.cx, dtSec, MAGNETIC_SPRING);
      const rCy = stepSpring(s.cy, t.cy, dtSec, MAGNETIC_SPRING);
      const rIx = stepSpring(s.ix, t.ix, dtSec, MAGNETIC_SPRING);
      const rIy = stepSpring(s.iy, t.iy, dtSec, MAGNETIC_SPRING);

      s.cx = { value: rCx.value, velocity: rCx.velocity };
      s.cy = { value: rCy.value, velocity: rCy.velocity };
      s.ix = { value: rIx.value, velocity: rIx.velocity };
      s.iy = { value: rIy.value, velocity: rIy.velocity };

      applyTransforms(rCx.value, rCy.value, rIx.value, rIy.value);

      if (rCx.atRest && rCy.atRest && rIx.atRest && rIy.atRest) {
        rafRef.current = null;
        if (containerRef.current) {
          containerRef.current.style.willChange = "auto";
        }
        if (innerRef.current) {
          innerRef.current.style.willChange = "auto";
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyTransforms]);

  useEffect(() => {
    if (isDisabled) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      targetRef.current = { cx: 0, cy: 0, ix: 0, iy: 0 };
      springsRef.current = {
        cx: { value: 0, velocity: 0 },
        cy: { value: 0, velocity: 0 },
        ix: { value: 0, velocity: 0 },
        iy: { value: 0, velocity: 0 },
      };
      if (containerRef.current) {
        containerRef.current.style.transform = "";
        containerRef.current.style.willChange = "auto";
      }
      if (innerRef.current) {
        innerRef.current.style.transform = "";
        innerRef.current.style.willChange = "auto";
      }
    }
  }, [isDisabled]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const onPointerEnter = useCallback(() => {
    if (isDisabled || !containerRef.current) return;
    rectRef.current = containerRef.current.getBoundingClientRect();
  }, [isDisabled]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<TContainer>) => {
      if (isDisabled || e.pointerType === "touch") return;
      if (!rectRef.current && containerRef.current) {
        rectRef.current = containerRef.current.getBoundingClientRect();
      }
      const rect = rectRef.current;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const nx = clamp((e.clientX - centerX) / (rect.width / 2), -1, 1);
      const ny = clamp((e.clientY - centerY) / (rect.height / 2), -1, 1);

      const cx = nx * maxOffset;
      const cy = ny * maxOffset;
      const ix = clamp(cx * innerMultiplier, -12, 12);
      const iy = clamp(cy * innerMultiplier, -12, 12);

      targetRef.current = { cx, cy, ix, iy };
      wakeLoop();
    },
    [innerMultiplier, isDisabled, maxOffset, wakeLoop]
  );

  const onPointerLeave = useCallback(() => {
    rectRef.current = null;
    if (isDisabled) return;
    targetRef.current = { cx: 0, cy: 0, ix: 0, iy: 0 };
    wakeLoop();
  }, [isDisabled, wakeLoop]);

  return {
    containerRef,
    innerRef,
    isDisabled,
    handlers: {
      onPointerEnter,
      onPointerMove,
      onPointerLeave,
    },
  };
}
