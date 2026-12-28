"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import { stepSpring, type SpringState } from "@/lib/motion";

export interface TabPillItem {
  key: string;
  label: string;
  href: string;
}

interface ElasticTabPillProps {
  items: TabPillItem[];
  activeKey: string;
  ariaLabel?: string;
  className?: string;
}

const LEADING_SPRING = { stiffness: 460, damping: 28, restDelta: 0.25, restSpeed: 0.5 };
const TRAILING_SPRING = { stiffness: 220, damping: 24, restDelta: 0.25, restSpeed: 0.5 };

/**
 * Elastic shared-layout tab indicator using GPU clip-path inset() and
 * dual leading/trailing springs so the pill stretches mid-flight before
 * snapping to the target tab's exact width.
 */
export function ElasticTabPill({
  items,
  activeKey,
  ariaLabel = "Section tabs",
  className = "",
}: ElasticTabPillProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const metricsRef = useRef<{
    trackWidth: number;
    left: number;
    right: number;
  }>({ trackWidth: 0, left: 0, right: 0 });

  const leftSpringRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const rightSpringRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const targetRef = useRef<{ left: number; right: number }>({ left: 0, right: 0 });
  const prevTargetRef = useRef<{ left: number; right: number }>({ left: 0, right: 0 });
  const directionRef = useRef<"left" | "right">("right");
  const initializedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const applyClipPath = useCallback(
    (left: number, right: number, trackWidth: number) => {
      if (!pillRef.current || trackWidth <= 0) return;
      const clampedLeft = Math.max(0, left);
      const clampedRight = Math.min(trackWidth, right);
      const rightInset = Math.max(0, trackWidth - clampedRight);
      pillRef.current.style.clipPath = `inset(0px ${rightInset.toFixed(2)}px 0px ${clampedLeft.toFixed(2)}px round 9999px)`;
    },
    []
  );

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    if (pillRef.current) {
      pillRef.current.style.willChange = "clip-path";
    }

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const leftConfig =
        directionRef.current === "left" ? LEADING_SPRING : TRAILING_SPRING;
      const rightConfig =
        directionRef.current === "right" ? LEADING_SPRING : TRAILING_SPRING;

      const rLeft = stepSpring(
        leftSpringRef.current,
        targetRef.current.left,
        dtSec,
        leftConfig
      );
      const rRight = stepSpring(
        rightSpringRef.current,
        targetRef.current.right,
        dtSec,
        rightConfig
      );

      leftSpringRef.current = { value: rLeft.value, velocity: rLeft.velocity };
      rightSpringRef.current = { value: rRight.value, velocity: rRight.velocity };

      applyClipPath(
        rLeft.value,
        rRight.value,
        metricsRef.current.trackWidth
      );

      if (rLeft.atRest && rRight.atRest) {
        rafRef.current = null;
        if (pillRef.current) {
          pillRef.current.style.willChange = "auto";
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyClipPath]);

  const measureAndSync = useCallback(
    (animate: boolean) => {
      const track = trackRef.current;
      const activeEl = itemRefs.current[activeKey];
      if (!track || !activeEl) return;

      const trackWidth = track.clientWidth;
      const left = activeEl.offsetLeft;
      const right = left + activeEl.offsetWidth;

      metricsRef.current = { trackWidth, left, right };

      if (!initializedRef.current || !animate || prefersReducedMotion) {
        initializedRef.current = true;
        targetRef.current = { left, right };
        prevTargetRef.current = { left, right };
        leftSpringRef.current = { value: left, velocity: 0 };
        rightSpringRef.current = { value: right, velocity: 0 };
        applyClipPath(left, right, trackWidth);
        return;
      }

      directionRef.current =
        left >= prevTargetRef.current.left ? "right" : "left";
      prevTargetRef.current = { left, right };
      targetRef.current = { left, right };
      wakeLoop();
    },
    [activeKey, applyClipPath, prefersReducedMotion, wakeLoop]
  );

  useLayoutEffect(() => {
    measureAndSync(true);
  }, [measureAndSync]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      measureAndSync(false);
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureAndSync]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <nav aria-label={ariaLabel} className={`flex justify-center ${className}`}>
      <div
        ref={trackRef}
        className="relative inline-flex items-center rounded-full bg-black/15 p-1 backdrop-blur-[2px]"
      >
        <span
          ref={pillRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] ${
            prefersReducedMotion ? "transition-opacity duration-150" : ""
          }`}
        />

        {items.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <Link
              key={item.key}
              ref={(el) => {
                itemRefs.current[item.key] = el;
              }}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`relative z-10 whitespace-nowrap rounded-full px-5 py-2 text-[14px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 ${
                isActive
                  ? "font-bold text-white"
                  : "font-medium text-white/75 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
