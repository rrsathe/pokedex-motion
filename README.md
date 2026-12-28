<div align="center">
  <img src="docs/media/pokedex-logo.svg" alt="Pokédex Motion Logo" width="88" height="88" />
  <h1>Pokédex Motion</h1>
  <p><strong>A 1,025-Pokémon National Pokédex upgraded with 10 GPU-composited, spring-physics micro-interactions — zero external animation libraries.</strong></p>

  <p>
    <a href="https://rrsathe.github.io/pokedex-motion/"><strong>Live Interactive Demo →</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.5-17171B?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.5" />
    <img src="https://img.shields.io/badge/React-19.3-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.3" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Vitest-22_Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
    <a href="https://github.com/rrsathe/pokedex-motion/actions/workflows/deploy.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/rrsathe/pokedex-motion/deploy.yml?branch=main&label=GitHub%20Pages&style=flat-square" alt="Deploy to GitHub Pages" />
    </a>
  </p>
</div>

---

## Hero Preview

> Interactive walkthrough of the Pokédex grid, Team Builder tray, Shiny toggle, and Detail Hero.

![Pokédex Motion Hero Demo](docs/media/hero-demo.gif)

<details>
<summary><strong>Media Capture & Optimization Guide (ffmpeg)</strong> — drop raw screen recordings into <code>docs/media/</code></summary>

Playwright was not installed in this environment, so `docs/media/` is pre-wired with relative paths. Record 2–4s clips of each interaction and convert them to crisp 60fps looping GIFs (&lt;5 MB) or MP4s using `ffmpeg`:

```bash
# Convert a raw screen recording to a 60fps palette-optimized GIF (< 5 MB)
ffmpeg -i raw-clip.mov -vf "fps=60,scale=720:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" -loop 0 docs/media/hero-demo.gif

# Convert to a lightweight H.264 MP4 for web/hero playback
ffmpeg -i raw-clip.mov -vf "fps=60,scale=1080:-2:flags=lanczos" -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart -an docs/media/hero-demo.mp4
```

</details>

---

## The 10 Micro-Interactions Showcase

| # | Interaction | Pokédex Surface | Physics / Technique | Preview |
|---|---|---|---|---|
| 1 | **Toggle Squash** | Shiny Sprite Toggle (Header & Detail Hero) | Sub-stepped `rAF` spring (`380/21`) driving `translate3d` + velocity-proportional `scaleX` (`≤1.35`) / `scaleY` (`≥0.85`) | `docs/media/01-toggle-squash.gif` |
| 2 | **Hold to Confirm** | Remove Team Member & Reset Pokédex Data | `1200ms` pointer/Space/Enter hold with `scaleX(0→1)` fill, `~300ms` ease-out drain on early release, `0.96` spring pulse | `docs/media/02-hold-to-confirm.gif` |
| 3 | **Magnetic Button** | "Random Pokémon" & "Add Starter Trio" CTAs | `useMagnetic` pointer-enter rect cache, `±8px` container + `1.4x` (`±12px`) inner parallax spring, disabled on `pointer: coarse` | `docs/media/03-magnetic-button.gif` |
| 4 | **Tab Pill Glide** | Detail Tabs (`About` / `Base Stats` / `Evolution`) | Dual-spring leading (`460/28`) & trailing (`220/24`) edges over `ResizeObserver` metrics via GPU `clip-path: inset()` | `docs/media/04-tab-pill-glide.gif` |
| 5 | **Skeleton Handoff** | Grid Cards & Detail Hero Artwork | `<50ms` cache bypass; overlay shimmer + `decode()` gate revealing content via synchronized `420ms` `clip-path` wave | `docs/media/05-skeleton-handoff.gif` |
| 6 | **Button to Progress** | "Export Team" & "Catch Pokémon" Actions | `clip-path` morph to progress track, `scaleX` fill, `aria-busy` lock, checkmark confirm, and `±6px` damped error shake | `docs/media/06-button-to-progress.gif` |
| 7 | **Origin-Aware Menu** | Generation, Quick Type & Sort Popovers | Viewport collision detection + vertical flip; `scale(0.88↔1)` + `opacity` anchored to exact trigger-center `transform-origin` | `docs/media/07-origin-aware-menu.gif` |
| 8 | **Search Expand** | Pokédex Name / National Dex Search Bar | `52×52` pill expanding via `clip-path` (`340/28`), icon `translate3d` center→left, >60% opacity gate, non-empty blur guard | `docs/media/08-search-expand.gif` |
| 9 | **Velocity Tilt** | Draggable 6-Slot Team Builder Cards | `PointerEvent` + `setPointerCapture`, EMA `vx = dx/dt` (`dt===0` guarded) mapped to `rotateZ ±18deg` around `50% 10%` | `docs/media/09-velocity-tilt.gif` |
| 10 | **Liquid Heart** | Favorite / Bookmark Toggle (Cards & Hero) | Instance-unique `<clipPath>` IDs, rising sine-wave `<path>` slosh with exponential decay, and top-impact scale pop | `docs/media/10-liquid-heart.gif` |

---

## Motion Engineering Principles

1. **GPU-Composited Only:** Every animation mutates exclusively `transform`, `opacity`, `clip-path`, and SVG `d` path attributes — zero layout-thrashing `width`, `height`, `top`, `left`, or `margin` animations.
2. **Mid-Flight Interruptible Springs:** `stepSpring()` in [`src/lib/motion.ts`](src/lib/motion.ts) uses sub-stepped (`1/120s`) semi-implicit Euler integration so rapid reversals preserve instantaneous position and velocity without snapping or diverging.
3. **Accessibility & Device Fallbacks:**
   - `@media (prefers-reduced-motion: reduce)` disables spring overshoot, velocity tilt, magnetic pull, and liquid slosh, replacing them with instant state changes or `150ms` opacity crossfades.
   - `@media (pointer: coarse)` disables hover-only magnetic attraction on touchscreens.
   - Full keyboard support including `Space` / `Enter` hold parity and `Escape` focus restoration.
4. **Zero Layout Shift:** All morphing, expanding, and skeleton transitions occur inside reserved layout bounds with `will-change` toggled dynamically only while springs are active.

---

## Architecture & Quick Start

```text
src/
├── lib/motion.ts                       # Sub-stepped spring solver, squash, tilt & menu geometry
├── hooks/
│   ├── useMotionPreferences.ts         # SSR-safe prefers-reduced-motion & pointer:coarse hooks
│   ├── useMagnetic.ts                  # Dual-layer cursor parallax spring hook
│   └── useVelocityTilt.ts              # Pointer-captured drag + EMA velocity Z-tilt hook
├── context/PokedexStore.tsx            # useSyncExternalStore team, favorites & shiny state
└── components/
    ├── TeamBuilderTray.tsx             # 6-slot draggable team tray + export & reset
    ├── PokemonDetailHero.tsx           # Detail hero with shiny toggle, heart & catch CTA
    └── motion/                         # Reusable UI motion primitives (1–10)
```

### Run Locally

```bash
git clone https://github.com/rrsathe/pokedex-motion.git
cd pokedex-motion
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

### Verify Build & Tests

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```
