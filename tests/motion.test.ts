import { describe, expect, it } from "vitest";
import {
  computeOriginMenuPlacement,
  computeSquashFromVelocity,
  computeVelocityTilt,
  getShinySpriteUrl,
  stepSpring,
} from "@/lib/motion";

describe("motion physics & geometry helpers", () => {
  it("stepSpring converges smoothly, supports mid-flight reversal, and stays stable for large dt", () => {
    let state = { value: 0, velocity: 0 };
    const config = { stiffness: 380, damping: 21 };

    let sawOvershoot = false;
    for (let i = 0; i < 40; i += 1) {
      const res = stepSpring(state, 100, 1 / 60, config);
      if (res.value > 100) sawOvershoot = true;
      state = { value: res.value, velocity: res.velocity };
    }
    expect(sawOvershoot).toBe(true);

    // Mid-flight reversal back to 0 without NaN or snapping
    const reversed = stepSpring(state, 0, 1 / 60, config);
    expect(Number.isFinite(reversed.value)).toBe(true);
    expect(Number.isFinite(reversed.velocity)).toBe(true);

    // Large dt clamp stability (1.0s frame drop)
    const hugeDt = stepSpring({ value: 0, velocity: 0 }, 100, 1.0, config);
    expect(Number.isFinite(hugeDt.value)).toBe(true);
    expect(Math.abs(hugeDt.value)).toBeLessThan(200);

    // Converges to rest
    let settle = { value: 0, velocity: 0 };
    for (let i = 0; i < 240; i += 1) {
      const res = stepSpring(settle, 100, 1 / 60, config);
      settle = { value: res.value, velocity: res.velocity };
      if (res.atRest) break;
    }
    expect(settle.value).toBe(100);
    expect(settle.velocity).toBe(0);
  });

  it("computeSquashFromVelocity returns (1,1) at rest and clamps to [1, 1.35] x [0.85, 1]", () => {
    expect(computeSquashFromVelocity(0)).toEqual({ scaleX: 1, scaleY: 1 });

    const fastRight = computeSquashFromVelocity(500);
    expect(fastRight.scaleX).toBeCloseTo(1.35, 5);
    expect(fastRight.scaleY).toBeCloseTo(0.85, 5);

    const fastLeft = computeSquashFromVelocity(-999);
    expect(fastLeft.scaleX).toBeCloseTo(1.35, 5);
    expect(fastLeft.scaleY).toBeCloseTo(0.85, 5);

    const mid = computeSquashFromVelocity(120);
    expect(mid.scaleX).toBeGreaterThan(1);
    expect(mid.scaleX).toBeLessThanOrEqual(1.35);
    expect(mid.scaleY).toBeLessThan(1);
    expect(mid.scaleY).toBeGreaterThanOrEqual(0.85);
  });

  it("computeVelocityTilt guards dt === 0 and negative dt, smooths via EMA, and clamps to ±18deg", () => {
    const zeroDt = computeVelocityTilt(25, 0, 0.5);
    expect(Number.isFinite(zeroDt.vx)).toBe(true);
    expect(Number.isFinite(zeroDt.tiltDeg)).toBe(true);
    expect(zeroDt.vx).toBe(0.5);

    const negDt = computeVelocityTilt(25, -10, 0.2);
    expect(Number.isFinite(negDt.tiltDeg)).toBe(true);
    expect(negDt.vx).toBe(0.2);

    const extremeRight = computeVelocityTilt(500, 5, 0);
    expect(extremeRight.tiltDeg).toBe(18);

    const extremeLeft = computeVelocityTilt(-500, 5, 0);
    expect(extremeLeft.tiltDeg).toBe(-18);
  });

  it("computeOriginMenuPlacement places below by default and flips upward near bottom viewport edge", () => {
    const below = computeOriginMenuPlacement(
      { left: 300, top: 40, right: 340, bottom: 80, width: 40, height: 40 },
      { width: 220, height: 180 },
      { width: 1200, height: 800 }
    );
    expect(below.verticalSide).toBe("bottom");
    expect(below.originY).toBe(0);
    expect(below.top).toBe(88);

    const flipped = computeOriginMenuPlacement(
      { left: 300, top: 700, right: 340, bottom: 740, width: 40, height: 40 },
      { width: 220, height: 180 },
      { width: 1200, height: 800 }
    );
    expect(flipped.verticalSide).toBe("top");
    expect(flipped.originY).toBe(180);
    expect(flipped.top).toBe(512);
    expect(flipped.originX).toBeGreaterThanOrEqual(12);
  });

  it("getShinySpriteUrl converts official artwork URLs idempotently", () => {
    const normal =
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png";
    const shiny =
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png";
    expect(getShinySpriteUrl(normal)).toBe(shiny);
    expect(getShinySpriteUrl(shiny)).toBe(shiny);
  });
});
