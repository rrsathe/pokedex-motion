"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import { clamp, stepSpring, type SpringState } from "@/lib/motion";

interface ExpandableSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
  ariaLabel?: string;
}

const EXPAND_SPRING = {
  stiffness: 340,
  damping: 28,
  restDelta: 0.002,
  restSpeed: 0.01,
};

/**
 * Search bar that starts as a centered 52x52 circular icon button, expands
 * horizontally via GPU clip-path while sliding the magnifying glass from center
 * to leading-left, and fades in placeholder/clear controls past 60% expansion.
 */
export function ExpandableSearchBar({
  value,
  onChange,
  onClear,
  placeholder = "What Pokémon are you looking for?",
  ariaLabel = "Search Pokémon by name or National Pokédex number",
}: ExpandableSearchBarProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [focused, setFocused] = useState(false);
  const expanded = focused || value.trim().length > 0;

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const widthRef = useRef(0);
  const springRef = useRef<SpringState>({ value: expanded ? 1 : 0, velocity: 0 });
  const targetRef = useRef(expanded ? 1 : 0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const applyExpansion = useCallback((progress: number) => {
    const fullW = widthRef.current;
    if (fullW <= 0) return;

    const p = clamp(progress, 0, 1);
    const collapsedW = Math.min(52, fullW);
    const currentW = collapsedW + (fullW - collapsedW) * p;
    const sideInset = Math.max(0, (fullW - currentW) / 2);
    const radius = 26 - p * 16;

    if (pillRef.current) {
      pillRef.current.style.clipPath = `inset(0px ${sideInset.toFixed(2)}px 0px ${sideInset.toFixed(2)}px round ${radius.toFixed(1)}px)`;
    }

    if (iconRef.current) {
      const centerX = fullW / 2 - 8;
      const leftX = 16;
      const iconX = centerX + (leftX - centerX) * p;
      iconRef.current.style.transform = `translate3d(${iconX.toFixed(2)}px, -50%, 0)`;
    }

    if (contentRef.current) {
      const contentOpacity = clamp((p - 0.6) / 0.4, 0, 1);
      contentRef.current.style.opacity = contentOpacity.toFixed(3);
      contentRef.current.style.pointerEvents = p > 0.55 ? "auto" : "none";
    }
  }, []);

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const step = stepSpring(
        springRef.current,
        targetRef.current,
        dtSec,
        EXPAND_SPRING
      );
      springRef.current = { value: step.value, velocity: step.velocity };
      applyExpansion(step.value);

      if (step.atRest) {
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyExpansion]);

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    widthRef.current = el.clientWidth;
    applyExpansion(expanded ? 1 : 0);
  }, [applyExpansion, expanded]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      widthRef.current = el.clientWidth;
      applyExpansion(springRef.current.value);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [applyExpansion]);

  useEffect(() => {
    targetRef.current = expanded ? 1 : 0;

    if (prefersReducedMotion) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      springRef.current = { value: targetRef.current, velocity: 0 };
      applyExpansion(targetRef.current);
      return;
    }

    wakeLoop();
  }, [applyExpansion, expanded, prefersReducedMotion, wakeLoop]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handleExpandClick = () => {
    setFocused(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  return (
    <div ref={wrapperRef} className="relative mt-2 h-[52px] w-full">
      {/* Animated pill surface */}
      <div
        ref={pillRef}
        className={`relative h-full w-full bg-[#F2F2F2] ${
          expanded ? "ring-1 ring-black/5" : "hover:bg-[#EAEAEF]"
        }`}
      >
        {/* Magnifying glass sliding from center -> leading left */}
        <span
          ref={iconRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1/2 z-20 inline-flex h-4 w-4 items-center justify-center text-[#747476]"
        >
          <Search className="h-4 w-4" />
        </span>

        {/* Collapsed clickable trigger */}
        {!expanded && (
          <button
            type="button"
            onClick={handleExpandClick}
            aria-label="Open search"
            className="absolute left-1/2 top-0 z-10 h-[52px] w-[52px] -translate-x-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA5D60]"
          />
        )}

        {/* Input & Clear button (fade in after 60% expansion) */}
        <div
          ref={contentRef}
          className={`relative z-10 h-full w-full ${
            prefersReducedMotion ? "transition-opacity duration-150" : ""
          }`}
        >
          <input
            ref={inputRef}
            type="search"
            value={value}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              if (value.trim() === "") {
                setFocused(false);
              }
            }}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            tabIndex={expanded ? 0 : -1}
            className="h-full w-full rounded-[10px] bg-transparent pl-11 pr-11 text-[15px] text-[#17171B] placeholder:text-[#747476] focus:outline-none focus:ring-2 focus:ring-[#EA5D60]/40"
          />
          {value && (
            <button
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#747476] hover:bg-black/5 hover:text-[#17171B]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
