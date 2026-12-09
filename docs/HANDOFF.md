# Pickup

Standing spec is `CLAUDE.md`. This file is the session state on top of that: what the page does now, which numbers are intentional, and what not to undo.

Code lives in `/Users/mapk/Sites/ten-commandments`. The Cursor folder `ten-commandments-bceae46f` is empty (only a `.vite` cache) and is not a git repo. Open the path above.

## Branch

Checked 8 Dec 2026, about 19:53 PT. Work continues on `main`.

| | |
| --- | --- |
| HEAD | `main` at `5306970`, same commit as `origin/main` |
| Scene | `4a96bd5` “Add 3D tablet scroll story”, merged in `5306970` |

`readme` (`8ac2bc5`, tracking `origin/readme`) is three commits ahead of `main`. Those commits do not touch `src/` or `CLAUDE.md`:

1. `502cc29` Rewrite README with story overview, setup, and file map
2. `71e90b3` Rename package and page metadata to Ten Commandments
3. `8ac2bc5` Remove Lovable gptengineer script

`readme` is only for more README, package, or `index.html` cleanup. Further animation work stays on `main` or a branch cut from it.

Other local branches, older, not this work: `bg-change`, `font-grenze`, `scroll-images`.

## Run

```bash
cd /Users/mapk/Sites/ten-commandments
npm run dev
```

Vite is set to port 8080 in `vite.config.ts`. If 8080 is taken it will step to 8081, 8082, and so on. Three servers have been left listening on those ports before.

If Vite throws `Cannot find module @rollup/rollup-darwin-arm64`:

```bash
npm install @rollup/rollup-darwin-arm64 --no-save
npm run dev
```

Do not delete `package-lock.json` to fix that. Stay on React 18 and `@react-three/fiber@8`. Fiber 9 needs React 19.

The play clock is a `setInterval` (32ms), not `requestAnimationFrame`. The embedded Cursor browser throttles rAF, so a frame-driven clock looks frozen there. `TabletFold` also re-applies the pose on a 50ms interval when frames stall.

## What the page does

1. Load and refresh land on the hero. `history.scrollRestoration = "manual"`. Until the opening finishes, wheel, touch, and scroll keys are cancelled, and overflow is hidden. A stray scroll position is pinned back to 0. That pin does not run while the arrow is seeking or playing, and it does not run after the story is done.
2. The hero arrow is the only way to start. It eases the page down to the closed block (`easeOutCubic`, 480ms). The hero does not fade. The canvas stays sticky. It is not lifted to `position: fixed` over the hero.
3. On arrival the block plays on a clock and is not scrubbed: a short hold, a fast crack, the split at the pace below, then the letters. See the clock table.
4. When the letters rest, scroll unlocks in both directions. Scrolling up returns to the hero. The tablets stay at the letter stop (progress stays `1`). Scrolling down runs the later beats.
5. Back on the hero, the arrow plays the opening again from a closed block. Clicking during a play does nothing.
6. `prefers-reduced-motion` jumps straight to the letter stop. The later scroll beats still scrub. Reduced motion shows the physical column and the numbering chart at once.

Background: `#261616` at the hero, `#FD5466` once the closed block is centered (one viewport). Smoothstep on all three channels. No CSS transition on that color. As `#numbering` enters, the field shifts toward `#00C4E0`. That must stay off the face cyan `#00E5FF`, or the cyan sides disappear.

## Opening clock

`src/pages/Index.tsx`, `storyProgress`. Progress is what `TabletFold` already keys off. Do not retune the TabletFold ranges to change timing. Change the clock.

| Beat | Time | Progress | Easing |
| --- | --- | --- | --- |
| Scroll to the block | 480ms | page scroll only | ease-out cubic |
| Closed block hold | 100ms | `0 → 0.08` | linear |
| Crack | 400ms | `0.08 → 0.26` | ease-out quart, so it zips |
| Split | 1650ms | `0.26 → 0.62` | linear in the clock. `TabletFold` still smoothsteps `0.28 → 0.62`. That 1650ms matches the previous dramatic split. Do not shorten it. |
| Letters | 880ms | `0.62 → 1` | ease-out quad |

Total after the scroll: 3030ms. Right stone is א ב ג ד ה, then left stone ו ז ח ט י.

`src/lib/story-play.ts` is a module singleton:

- `seeking` — the scroll down is running. Progress stays 0.
- `active` — the block clock is running. `TabletFold` reads `storyPlay.progress`.
- `done` — letters are at rest. Progress ref is forced to 1. Apart and the later beats follow scroll.
- `progress` — 0 to 1 during `active`.

Replay sets `done` false, progress 0, locks the page, then runs the same two phases. `finishStory` will no-op if `done` is already true, so replay must clear `done` first.

## Later scroll

Owned by `ScrollAnimation.tsx` after `storyPlay.done`. Canvas is `sticky top-0 h-screen`, `pointer-events: none`, clear alpha 0, `NoToneMapping`, sRGB. Camera `[0, 1.16, 5.48]`, fov 72, root pitch −12°. Do not pull the camera back. Do not pitch the other way.

Apart starts once scroll passes `#tablet-track`. Distance is `0.7 * innerHeight`. Tablets slide until about 56px (`GAP_PX`) remains between the text and each tablet. Yaw is searched so the pale face keeps the letter-stop angle toward the camera. Do not add an extra atan2 yaw. Do not freeze yaw at 48° while translating. `OPEN_ANGLE` is 48°. `SPREAD` is 0.52.

An ink mouse (`#1A100E`, 28×44) sits at the letter stop. Its wheel travels down. It fades across the first 22% of the apart distance. It must not show on the hero (`after` has to be near 0, not merely `<= 2`).

`PhysicalTablets` is a narrow column, `relative z-0`, so the tablets can paint over the text when they return to center. Blocks fade and rise as they hit the reading line and fade as they leave the top. Stat numbers are `text-[8.25rem]`. Do not shrink them. Mohs follows paragraph 0. Size and weight follow paragraph 1.

Dimension lines are white IBM Plex Mono, length only, on the right tablet, while `[data-dimensions]` is in the reading band and gather is still under 0.02. Height 18 is on the outer cyan edge. Depth 9 sits in the midpoint gap. No witness lines, no end ticks.

When the last physical block scrolls up, gather closes the pair back to the letter-stop pose (hinges stay open, scale stays 1). Smaller numbers pop: left stone 1–5 (ו ז ח ט י), then right stone 6–10 (א ב ג ד ה). Then the pair lifts off (`exit` from gather 0.72). An `h-[80vh]` spacer sits between the column and the chart so the title arrives as the tablets leave.

`Numbering` is not scrubbed. An `IntersectionObserver` at threshold 0.82 waits 1100ms, then a clock plays. Title and intro sit alone, then scale to 0.64 and fade over 780ms while the grid flips by column, left to right. After the grid is complete, the legend and the commandments flip in together from the top. Panels are `h-9 w-9`. The grid is centered with `minmax(0,1fr) auto minmax(0,1fr)`. Commandments on the right, key on the left. Column letters and legend marks use Frank Ruhl, not gothic. The chart plays once per mount. Replaying the hero arrow does not replay the chart.

## Locked choices

One object the whole time. Halves hinge on the outer edges. No PNG crossfade, no fire, no debris, no falling pieces. Flat `MeshBasicMaterial`. Ink stroke sits up-left of the fill (`SHIFT_X = -0.046`, `SHIFT_Y = 0.044`) and is a screen-pixel `Line`.

Numbers on the stones are 1–10 only, after the physical column. Commandment sentences stay on the chart.

Rejected and should stay gone: scroll slowdown / a read-rate, apart yaw that flattens the faces, dimension witness lines and end ticks, parking and shrinking the tablets at the top of the screen, scrubbing the numbering chart, a legend that arrives after the commandments, 64px chart cells.

## Files

- `src/pages/Index.tsx` — hero, lock, arrow, play clock, background
- `src/lib/story-play.ts` — `seeking`, `active`, `done`, `progress`
- `src/components/ScrollAnimation.tsx` — sticky canvas, apart, gather, letter-stop arrow
- `src/components/TabletFold.tsx` — cube, hinges, crack, letters, numbers, dimension lines
- `src/components/PhysicalTablets.tsx` — column and stats
- `src/components/Numbering.tsx` — chart, commandments, key
- `src/hooks/use-scroll-animation.tsx` — background progress only. Do not drive the scene with a second instance.
- `CLAUDE.md` — the spec to keep in sync if the sequence changes
- `public/fonts/FrankRuhlLibre-Bold.ttf` — 3D letters and stone numbers
- `public/fonts/IBMPlexMono-Regular.ttf` — dimension labels only
- `public/lovable-uploads/` — drawings. Style reference only.

## Traps already hit

- A refresh used to restore a deep scroll, the lock held it, and the page was an empty cyan field (`#00C4E0` past the chart). Manual scroll restoration plus the top pin fixes that. Do not pin to the top after `storyPlay.done`, or the user cannot scroll back down.
- `finishStory` used to clamp scroll to the track, so the hero was unreachable. That clamp is gone.
- A fade of the hero, and a `fixed` canvas over the hero, hid the scroll down to the block. The arrow must move `window.scrollY`.
- One smoothstep across the whole block play made the crack and the letters feel linear and slow. Timing is per beat now.
- The physical column was `z-10` and covered the tablets when they returned to center. It is `z-0`.
- Gothic at the chart’s column size read as symbols. Those marks are Frank Ruhl.
- `window.scrollTo` from script does not always notify listeners. The play clock dispatches `scroll` and `story-play`.
