"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";

interface SkeletonHandoffProps {
  ready: boolean;
  children: React.ReactNode;
  resetKey?: string | number;
  skeletonClassName?: string;
  roundedClassName?: string;
  className?: string;
}

type HandoffPhase = "pending" | "loading" | "revealing" | "done";

function SkeletonHandoffInner({
  ready,
  children,
  skeletonClassName = "bg-white/25",
  roundedClassName = "rounded-[16px]",
  className = "",
}: Omit<SkeletonHandoffProps, "resetKey">) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [elapsed50ms, setElapsed50ms] = useState(false);
  const [revealDone, setRevealDone] = useState(ready);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const phase: HandoffPhase = revealDone
    ? "done"
    : !elapsed50ms
    ? ready
      ? "done"
      : "pending"
    : ready
    ? "revealing"
    : "loading";

  // 50ms cache-bypass gate
  useEffect(() => {
    if (phase !== "pending") return;
    const timer = window.setTimeout(() => {
      setElapsed50ms(true);
    }, 50);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Synchronized shimmer wave + clip-path peel
  useEffect(() => {
    if (phase !== "revealing") return;

    if (prefersReducedMotion) {
      if (overlayRef.current) {
        overlayRef.current.style.opacity = "0";
      }
      const timer = window.setTimeout(() => {
        setRevealDone(true);
      }, 150);
      return () => window.clearTimeout(timer);
    }

    const duration = 420;
    const start = performance.now();

    if (overlayRef.current) {
      overlayRef.current.style.willChange = "clip-path";
    }
    if (waveRef.current) {
      waveRef.current.style.willChange = "transform";
    }

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic in-out
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const pct = eased * 100;

      if (overlayRef.current) {
        overlayRef.current.style.clipPath = `inset(0px 0px 0px ${pct.toFixed(2)}%)`;
      }
      if (waveRef.current) {
        waveRef.current.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
      }

      if (t >= 1) {
        rafRef.current = null;
        setRevealDone(true);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [phase, prefersReducedMotion]);

  return (
    <div className={`relative ${className}`}>
      {children}

      {(phase === "loading" || phase === "revealing") && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 overflow-hidden ${roundedClassName} ${skeletonClassName} ${
            prefersReducedMotion ? "transition-opacity duration-150" : ""
          }`}
        >
          {phase === "loading" && !prefersReducedMotion && (
            <span className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 -left-full w-full bg-gradient-to-r from-transparent via-white/45 to-transparent" />
          )}

          {phase === "revealing" && !prefersReducedMotion && (
            <span
              ref={waveRef}
              className="pointer-events-none absolute inset-0 block"
            >
              <span className="block h-full w-10 -translate-x-5 bg-gradient-to-r from-transparent via-white/70 to-transparent" />
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Eliminates hard skeleton/content swaps by rendering the skeleton overlay
 * above real content, bypassing it if data resolves in <50ms, and revealing
 * content via a synchronized shimmer wave + GPU clip-path wipe.
 */
export function SkeletonHandoff({
  resetKey,
  ...props
}: SkeletonHandoffProps) {
  return <SkeletonHandoffInner key={resetKey} {...props} />;
}

interface HandoffImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
  skeletonClassName?: string;
  roundedClassName?: string;
  wrapperClassName?: string;
}

function HandoffImageInner({
  src,
  fallbackSrc,
  skeletonClassName,
  roundedClassName = "rounded-full",
  wrapperClassName = "",
  alt,
  onLoad,
  onError,
  ...rest
}: HandoffImageProps) {
  const [activeSrc, setActiveSrc] = useState(src);
  const [ready, setReady] = useState(false);

  return (
    <SkeletonHandoff
      ready={ready}
      resetKey={activeSrc}
      skeletonClassName={skeletonClassName}
      roundedClassName={roundedClassName}
      className={wrapperClassName}
    >
      <Image
        {...rest}
        src={activeSrc}
        alt={alt}
        onLoad={(e) => {
          const img = e.currentTarget;
          if (typeof img.decode === "function") {
            img
              .decode()
              .catch(() => {})
              .finally(() => setReady(true));
          } else {
            setReady(true);
          }
          onLoad?.(e);
        }}
        onError={(e) => {
          if (fallbackSrc && activeSrc !== fallbackSrc) {
            setActiveSrc(fallbackSrc);
          } else {
            setReady(true);
          }
          onError?.(e);
        }}
      />
    </SkeletonHandoff>
  );
}

/**
 * Next.js Image wrapped with SkeletonHandoff + decode() readiness and fallback
 * URL recovery if a shiny artwork variant is unavailable.
 */
export function HandoffImage(props: HandoffImageProps) {
  return <HandoffImageInner key={props.src} {...props} />;
}
