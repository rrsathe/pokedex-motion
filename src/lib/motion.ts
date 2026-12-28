export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  restDelta?: number;
  restSpeed?: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

export interface SpringStepResult {
  value: number;
  velocity: number;
  atRest: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (min > max) return min;
  return Math.min(max, Math.max(min, value));
}

const MAX_DT_SEC = 0.064;
const SUB_STEP_SEC = 1 / 120;

/**
 * Advances a damped harmonic spring using sub-stepped semi-implicit Euler
 * integration so stiff springs stay numerically stable across frame drops.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  dtSec: number,
  config: SpringConfig
): SpringStepResult {
  const mass = Math.max(0.01, config.mass ?? 1);
  const restDelta = config.restDelta ?? 0.001;
  const restSpeed = config.restSpeed ?? 0.001;

  let value = Number.isFinite(state.value) ? state.value : target;
  let velocity = Number.isFinite(state.velocity) ? state.velocity : 0;

  let remaining = clamp(dtSec, 0, MAX_DT_SEC);
  if (remaining === 0) {
    const atRest =
      Math.abs(target - value) <= restDelta &&
      Math.abs(velocity) <= restSpeed;
    return { value, velocity, atRest };
  }

  while (remaining > 0) {
    const step = Math.min(remaining, SUB_STEP_SEC);
    const force = -config.stiffness * (value - target);
    const dampingForce = -config.damping * velocity;
    const accel = (force + dampingForce) / mass;
    velocity += accel * step;
    value += velocity * step;
    remaining -= step;
  }

  const atRest =
    Math.abs(target - value) <= restDelta && Math.abs(velocity) <= restSpeed;

  if (atRest) {
    return { value: target, velocity: 0, atRest: true };
  }

  return { value, velocity, atRest: false };
}

/**
 * Maps instantaneous travel velocity to horizontal stretch / vertical squash
 * for toggle knobs while preserving area-like visual balance.
 */
export function computeSquashFromVelocity(
  velocity: number,
  maxStretchX = 1.35,
  minSquashY = 0.85,
  velocityRef = 240
): { scaleX: number; scaleY: number } {
  if (!Number.isFinite(velocity) || velocity === 0) {
    return { scaleX: 1, scaleY: 1 };
  }
  const safeRef = Math.max(1e-3, velocityRef);
  const t = clamp(Math.abs(velocity) / safeRef, 0, 1);
  const eased = 1 - Math.pow(1 - t, 2);
  return {
    scaleX: 1 + (maxStretchX - 1) * eased,
    scaleY: 1 - (1 - minSquashY) * eased,
  };
}

/**
 * Smooths horizontal pointer velocity (px/ms) with an exponential moving
 * average and maps it to a clamped Z-axis pendulum tilt in degrees.
 */
export function computeVelocityTilt(
  dx: number,
  dtMs: number,
  prevSmoothedVx: number,
  alpha = 0.35,
  sensitivity = 9.5,
  maxDeg = 18
): { vx: number; tiltDeg: number } {
  const safePrev = Number.isFinite(prevSmoothedVx) ? prevSmoothedVx : 0;
  if (!Number.isFinite(dx) || !Number.isFinite(dtMs) || dtMs <= 0) {
    return {
      vx: safePrev,
      tiltDeg: clamp(safePrev * sensitivity, -maxDeg, maxDeg),
    };
  }

  const rawVx = dx / dtMs;
  const vx = safePrev * (1 - alpha) + rawVx * alpha;
  return {
    vx,
    tiltDeg: clamp(vx * sensitivity, -maxDeg, maxDeg),
  };
}

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface SizeLike {
  width: number;
  height: number;
}

export interface OriginMenuPlacement {
  top: number;
  left: number;
  originX: number;
  originY: number;
  verticalSide: "top" | "bottom";
  horizontalAlign: "left" | "right";
}

/**
 * Computes viewport-aware menu placement and exact pixel transform-origin
 * relative to the trigger center, flipping upward when near the bottom edge.
 */
export function computeOriginMenuPlacement(
  triggerRect: RectLike,
  menuSize: SizeLike,
  viewport: SizeLike,
  options?: {
    gap?: number;
    padding?: number;
    preferredAlign?: "left" | "right";
  }
): OriginMenuPlacement {
  const gap = options?.gap ?? 8;
  const padding = options?.padding ?? 12;
  const preferredAlign = options?.preferredAlign ?? "right";

  const spaceBelow = viewport.height - padding - (triggerRect.bottom + gap);
  const spaceAbove = triggerRect.top - gap - padding;

  let verticalSide: "top" | "bottom" = "bottom";
  let top = triggerRect.bottom + gap;

  if (
    top + menuSize.height > viewport.height - padding &&
    (spaceAbove >= menuSize.height || spaceAbove > spaceBelow)
  ) {
    verticalSide = "top";
    top = Math.max(padding, triggerRect.top - gap - menuSize.height);
  }

  top = clamp(top, padding, Math.max(padding, viewport.height - padding - menuSize.height));

  const preferredLeft =
    preferredAlign === "right"
      ? triggerRect.right - menuSize.width
      : triggerRect.left;

  const left = clamp(
    preferredLeft,
    padding,
    Math.max(padding, viewport.width - padding - menuSize.width)
  );

  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const originX = clamp(
    triggerCenterX - left,
    12,
    Math.max(12, menuSize.width - 12)
  );
  const originY = verticalSide === "bottom" ? 0 : menuSize.height;

  return {
    top,
    left,
    originX,
    originY,
    verticalSide,
    horizontalAlign: preferredAlign,
  };
}

/**
 * Converts a PokéAPI official artwork URL into its shiny variant URL.
 */
export function getShinySpriteUrl(spriteUrl: string): string {
  if (
    spriteUrl.includes("/official-artwork/") &&
    !spriteUrl.includes("/official-artwork/shiny/")
  ) {
    return spriteUrl.replace("/official-artwork/", "/official-artwork/shiny/");
  }
  return spriteUrl;
}
