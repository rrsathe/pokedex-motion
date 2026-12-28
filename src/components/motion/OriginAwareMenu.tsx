"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { usePrefersReducedMotion } from "@/hooks/useMotionPreferences";
import {
  computeOriginMenuPlacement,
  stepSpring,
  type OriginMenuPlacement,
  type SpringState,
} from "@/lib/motion";

export interface OriginMenuTriggerProps {
  ref: React.RefObject<HTMLButtonElement | null>;
  open: boolean;
  toggle: () => void;
  "aria-expanded": boolean;
  "aria-haspopup": "menu";
}

interface OriginAwareMenuProps {
  trigger: (props: OriginMenuTriggerProps) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: "left" | "right";
  label: string;
  menuClassName?: string;
}

const MENU_SPRING = {
  stiffness: 420,
  damping: 30,
  restDelta: 0.004,
  restSpeed: 0.01,
};

/**
 * Viewport-collision-aware popover menu that measures its trigger center,
 * flips upward near bottom edges, and animates scale(0.88 ↔ 1) + opacity
 * directly from that computed transform-origin.
 */
export function OriginAwareMenu({
  trigger,
  children,
  align = "right",
  label,
  menuClassName = "",
}: OriginAwareMenuProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [placement, setPlacement] = useState<OriginMenuPlacement>({
    top: 0,
    left: 0,
    originX: 0,
    originY: 0,
    verticalSide: "bottom",
    horizontalAlign: align,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const springRef = useRef<SpringState>({ value: 0, velocity: 0 });
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const applyProgress = useCallback(
    (progress: number) => {
      const el = menuRef.current;
      if (!el) return;
      const clampedOpacity = Math.min(1, Math.max(0, progress));
      if (prefersReducedMotion) {
        el.style.opacity = String(clampedOpacity);
        el.style.transform = "scale(1)";
        return;
      }
      const scale = 0.88 + 0.12 * progress;
      el.style.opacity = clampedOpacity.toFixed(3);
      el.style.transform = `scale(${scale.toFixed(4)})`;
    },
    [prefersReducedMotion]
  );

  const wakeLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    if (menuRef.current) {
      menuRef.current.style.willChange = "transform, opacity";
    }

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.064, Math.max(0.001, (now - prev) / 1000));

      const step = stepSpring(
        springRef.current,
        targetRef.current,
        dtSec,
        MENU_SPRING
      );
      springRef.current = { value: step.value, velocity: step.velocity };
      applyProgress(step.value);

      if (step.atRest) {
        rafRef.current = null;
        if (menuRef.current) {
          menuRef.current.style.willChange = "auto";
        }
        if (targetRef.current === 0) {
          setMounted(false);
        }
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyProgress]);

  const updatePlacement = useCallback(() => {
    const triggerEl = triggerRef.current;
    const menuEl = menuRef.current;
    if (!triggerEl || !menuEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    const menuRect = menuEl.getBoundingClientRect();
    const menuWidth = menuEl.offsetWidth || menuRect.width || 220;
    const menuHeight = menuEl.offsetHeight || menuRect.height || 200;

    const next = computeOriginMenuPlacement(
      triggerRect,
      { width: menuWidth, height: menuHeight },
      { width: window.innerWidth, height: window.innerHeight },
      { preferredAlign: align }
    );
    setPlacement(next);
  }, [align]);

  // Pure state setter so render-prop callers never touch refs during render.
  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const toggle = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setMounted(true);
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (!mounted) return;
    if (open) {
      updatePlacement();
      targetRef.current = 1;
      if (prefersReducedMotion) {
        applyProgress(1);
      } else {
        wakeLoop();
      }
      return;
    }

    targetRef.current = 0;
    if (prefersReducedMotion) {
      applyProgress(0);
      const timer = window.setTimeout(() => {
        setMounted(false);
      }, 150);
      return () => window.clearTimeout(timer);
    }
    wakeLoop();
  }, [applyProgress, mounted, open, prefersReducedMotion, updatePlacement, wakeLoop]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const onViewportChange = () => updatePlacement();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, updatePlacement]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <>
      {trigger({
        ref: triggerRef,
        open,
        toggle,
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}

      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{
              transform: `translate3d(${placement.left.toFixed(1)}px, ${placement.top.toFixed(1)}px, 0)`,
            }}
            className="fixed left-0 top-0 z-50"
          >
            <div
              ref={menuRef}
              role="menu"
              aria-label={label}
              style={{
                transformOrigin: `${placement.originX.toFixed(1)}px ${placement.originY.toFixed(1)}px`,
                opacity: prefersReducedMotion ? (open ? 1 : 0) : 0,
              }}
              className={`rounded-[16px] border border-black/5 bg-white p-2 shadow-[0_18px_40px_-10px_rgba(23,23,27,0.22)] ${
                prefersReducedMotion ? "transition-opacity duration-150" : ""
              } ${menuClassName}`}
            >
              {children(handleClose)}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
