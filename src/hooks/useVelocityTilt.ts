"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { computeVelocityTilt, stepSpring, type SpringState } from "@/lib/motion";
import { usePrefersReducedMotion } from "./useMotionPreferences";

interface UseVelocityTiltOptions {
  disabled?: boolean;
  onDragStart?: () => void;
  onDragMove?: (dx: number, dy: number, clientX: number, clientY: number) => void;
  onDragEnd?: (dx: number, dy: number, clientX: number, clientY: number) => void;
}

const TILT_SPRING_DRAG = { stiffness: 280, damping: 16, restDelta: 0.05, restSpeed: 0.05 };
const SETTLE_SPRING = { stiffness: 220, damping: 16, restDelta: 0.08, restSpeed: 0.08 };

/**
 * Provides pointer-captured dragging with smoothed horizontal velocity mapped
 * to a pendulum-style Z-axis tilt (±18deg around 50% 10%).
 */
export function useVelocityTilt<TElement extends HTMLElement = HTMLElement>(
  options?: UseVelocityTiltOptions
) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const disabled = Boolean(options?.disabled);

  const elementRef = useRef<TElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    lastMoveTime: number;
    smoothedVx: number;
    targetX: number;
    targetY: number;
    targetTilt: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    lastMoveTime: 0,
    smoothedVx: 0,
    targetX: 0,
    targetY: 0,
    targetTilt: 0,
  });

  const springsRef = useRef<{
    x: SpringState;
    y: SpringState;
    tilt: SpringState;
  }>({
    x: { value: 0, velocity: 0 },
    y: { value: 0, velocity: 0 },
    tilt: { value: 0, velocity: 0 },
  });

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const applyTransform = useCallback(
    (x: number, y: number, tilt: number, dragging: boolean) => {
      const el = elementRef.current;
      if (!el) return;
      const scale = dragging && !prefersReducedMotion ? 1.04 : 1;
      el.style.transformOrigin = "50% 10%";
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${tilt.toFixed(2)}deg) scale(${scale})`;
    },
    [prefersReducedMotion]
  );

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = null;

    if (elementRef.current) {
      elementRef.current.style.willChange = "transform";
    }

    const tick = (now: number) => {
      const prev = lastFrameRef.current ?? now;
      lastFrameRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const drag = dragRef.current;
      const s = springsRef.current;

      if (drag.active) {
        if (now - drag.lastMoveTime > 40) {
          drag.targetTilt *= Math.pow(0.06, dtSec);
          drag.smoothedVx *= Math.pow(0.06, dtSec);
        }

        s.x = { value: drag.targetX, velocity: 0 };
        s.y = { value: drag.targetY, velocity: 0 };

        const targetTilt = prefersReducedMotion ? 0 : drag.targetTilt;
        const rTilt = stepSpring(s.tilt, targetTilt, dtSec, TILT_SPRING_DRAG);
        s.tilt = { value: rTilt.value, velocity: rTilt.velocity };

        applyTransform(s.x.value, s.y.value, s.tilt.value, true);
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      const rX = stepSpring(s.x, 0, dtSec, SETTLE_SPRING);
      const rY = stepSpring(s.y, 0, dtSec, SETTLE_SPRING);
      const rTilt = stepSpring(s.tilt, 0, dtSec, SETTLE_SPRING);

      s.x = { value: rX.value, velocity: rX.velocity };
      s.y = { value: rY.value, velocity: rY.velocity };
      s.tilt = { value: rTilt.value, velocity: rTilt.velocity };

      applyTransform(rX.value, rY.value, prefersReducedMotion ? 0 : rTilt.value, false);

      if (rX.atRest && rY.atRest && rTilt.atRest) {
        rafRef.current = null;
        if (elementRef.current) {
          elementRef.current.style.willChange = "auto";
          elementRef.current.style.transform = "";
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyTransform, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<TElement>) => {
      if (disabled) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-no-drag='true'], button, a")) {
        return;
      }

      const el = elementRef.current;
      if (!el) return;

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }

      const now = performance.now();
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastTime: now,
        lastMoveTime: now,
        smoothedVx: 0,
        targetX: 0,
        targetY: 0,
        targetTilt: 0,
      };
      setIsDragging(true);
      options?.onDragStart?.();
      wakeLoop();
    },
    [disabled, options, wakeLoop]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<TElement>) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const now = performance.now();
      const dx = e.clientX - drag.lastX;
      const dtMs = now - drag.lastTime;

      const { vx, tiltDeg } = computeVelocityTilt(dx, dtMs, drag.smoothedVx);
      drag.smoothedVx = vx;
      drag.targetTilt = prefersReducedMotion ? 0 : tiltDeg;
      drag.lastX = e.clientX;
      drag.lastTime = now;
      drag.lastMoveTime = now;

      const totalDx = e.clientX - drag.startX;
      const totalDy = e.clientY - drag.startY;
      drag.targetX = totalDx;
      drag.targetY = totalDy * 0.25;

      options?.onDragMove?.(totalDx, totalDy, e.clientX, e.clientY);
    },
    [options, prefersReducedMotion]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<TElement>) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      drag.active = false;
      drag.pointerId = null;
      drag.targetX = 0;
      drag.targetY = 0;
      drag.targetTilt = 0;
      drag.smoothedVx = 0;

      try {
        if (elementRef.current?.hasPointerCapture(e.pointerId)) {
          elementRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }

      const totalDx = e.clientX - drag.startX;
      const totalDy = e.clientY - drag.startY;
      setIsDragging(false);
      options?.onDragEnd?.(totalDx, totalDy, e.clientX, e.clientY);
      wakeLoop();
    },
    [options, wakeLoop]
  );

  return {
    elementRef,
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
