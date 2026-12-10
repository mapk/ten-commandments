# Pickup

Standing spec is `CLAUDE.md`. This file is the session state on top of that: what the page does now, which numbers are intentional, and what not to undo.

Code lives in `/Users/mapk/Sites/ten-commandments`. The Cursor folder `ten-commandments-bceae46f` is empty (only a `.vite` cache) and is not a git repo. Open the path above.

## Branch

Checked 9 Dec 2026. Story work is on `laws-and-numbering`, pull request #6. That branch is cut from `origin/main` after the readme merge (`ee0fd8e`).

Local `main` was left behind: one unpushed handoff commit, and missing the four readme commits now on `origin/main`. Do not commit new story work onto that local `main`. Cut from `origin/main` or continue `laws-and-numbering`.

The readme commits do not touch `src/` or `CLAUDE.md`:

1. `502cc29` Rewrite README with story overview, setup, and file map
2. `71e90b3` Rename package and page metadata to Ten Commandments
3. `8ac2bc5` Remove Lovable gptengineer script
4. `ee0fd8e` Merge pull request #5

Other local branches, older, not this work: `bg-change`, `font-grenze`, `scroll-images`, `readme`.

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

## Outline

The journal outline is `docs/ten-commandments-outline.pdf`. The standing map, with status and the unfinished copy, is the Outline section in `CLAUDE.md`. Do not invent chapters that are not on those pages.

Built through the laws chapter (PDF pages 1, 2, 3 right, and 4). Page 5 left has the arrow scroll: the tablets ease apart, then five red arrows draw top to bottom. The essay under those pairs is not on the page. Next copy is still that essay, then page 5 right, “How the five principles relate, vertically.” `#commandments-vertical` is an empty landing. Do not write it until asked.

Evolution of Hebrew (PDF page 3, left: Pictographic, Paleo-Hebrew, DSS Hebrew, Modern Hebrew) is skipped on purpose. Do not build it. Numbering the ten, on the right of that same page, stays.

Still unbuilt after the two structure chapters: page 6 (Subject of Law: 34 subjects the 613 tie to, Torah word counts, laws by book, seven things before creation, New Testament counts, and “Yeshua is the Torah come to provide direction to His people - Israel.”), page 7 (“Which laws are applicable to you?”), and page 9 (about the author, about the project). Page 8 is blank on purpose. Leave it empty.

The tablets’ return into the laws chapter comes from the left and right at mid height. Do not bring them in from the top corners.

## What the page does

1. Load and refresh land on the hero. `history.scrollRestoration = "manual"`. The Hebrew lines type on in reading order: right column top to bottom, then the left, each line right to left. Until the opening finishes, wheel, touch, and scroll keys are cancelled, and overflow is hidden. A stray scroll position is pinned back to 0. That pin does not run while the arrow is seeking or playing, and it does not run after the story is done. A structure-menu jump sets `storyPlay.done` and clears the overflow lock. The opening interval must bail once `done` is set, or the clock keeps running after the jump.
2. The hero arrow is the only way to start. It eases the page down to the closed block (`easeOutCubic`, 480ms). The hero does not fade. The canvas stays sticky. It is not lifted to `position: fixed` over the hero.
3. On arrival the block plays on a clock and is not scrubbed: a short hold, a fast crack, the split at the pace below, then the letters. See the clock table.
4. When the letters rest, scroll unlocks in both directions. Scrolling up returns to the hero. The tablets stay at the letter stop (progress stays `1`). Scrolling down runs the later beats.
5. Back on the hero, the arrow plays the opening again from a closed block. Clicking during a play does nothing.
6. `prefers-reduced-motion` shows the hero lines at once and jumps straight to the letter stop. The later scroll beats still scrub. Reduced motion shows the physical column, the numbering chart, and the final stat numbers at once. It still hides the relate text below the diagram rail.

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

`PhysicalTablets` is a narrow column, `relative z-0`, so the tablets can paint over the text when they return to center. Blocks fade and rise as they hit the reading line and fade as they leave the top. Stat numbers are `text-[8.25rem]`. Do not shrink them. Mohs follows paragraph 0. Size and weight follow paragraph 1. Those numbers count up from 0 once, over 1100ms, when the element top crosses `0.9vh` (`CountRun` gate `screen`). `CountDigit` reserves the final width so the line does not jump. Reduced motion shows the final number.

Dimension lines are white IBM Plex Mono, length only, on the right tablet, while `[data-dimensions]` is in the reading band and gather is still under 0.02. Height 18 is on the outer cyan edge. Depth 9 sits in the midpoint gap. No witness lines, no end ticks.

When the last physical block scrolls up, gather closes the pair back to the letter-stop pose (hinges stay open, scale stays 1). Smaller numbers pop: left stone 1–5 (ו ז ח ט י), then right stone 6–10 (א ב ג ד ה). Then the pair lifts off (`exit` from gather 0.72). An `h-[80vh]` spacer sits between the column and the chart so the title arrives as the tablets leave.

`Numbering` scrubs. Progress is `-root.top / (offsetHeight - innerHeight)` across `h-[320vh]`. Title and intro sit alone, then scale down and fade while the grid flips by column, left to right. Headers and the legend flip at progress `0.22`. Commandment lines flip from `0.66`. The board is `h-3/5 w-1/3`, centered in the sticky frame. Column marks are T, R, LXX, P, L, A, C at `text-sm`, not rotated. The legend sits `absolute right-full` (`mr-6`) and spells the marks out. Commandment lines are gothic `text-2xl leading-tight`. The text column has `pl-10` on top of the board `gap-x-2`. Panels fill the row. `gap-y-1.5` only. Do not add vertical padding or a larger row gap inside this height. That shrinks the bars. Grow `h-3/5` if the panels need to be taller. After the grid is ready, pointer movement nudges the panels. Reduced motion shows the board at once. Scrolling back reverses the flips.

## Laws

After the chart, `#tablet-return` is `TABLET_RETURN_HEIGHT` (`980vh`). Shared distances in `src/lib/tablet-return.ts`: reentry 2 viewports, diagram 2.4, spread 1, relate 3.4. The relate budget ends shortly after the column, so the arrow scroll is not sitting behind an empty run. Do not retune one caller. `RELATE_TOP` is `625vh`. `LAWS_CHAPTER` lights the first menu icon. `LAWS_JUMP` is where that icon scrolls.

`LoveDiagram` is `fixed inset-0 z-[3]`, pointer-events none. It reads `readTabletReturn`. Opacity is `1 - span(depart, 0, 0.36)`, so the diagram is gone before the tablets slide home. Lower box fill stays `#261616`, or the relate text shows through the box. It sets `--diagram-rail-y` and dispatches `diagram-rail`.

`RelateLaws` is z-2, `max-w-[34rem]`, cyan `#00E5FF`, Frank Ruhl, `text-lg leading-6 text-justify`. The mask fades the top `10vh` of the viewport and the `10vh` into the rail, and hides everything below the rail. `pb-[50vh]` must not delay the exit: `readDepart` subtracts that padding. Quotes are white gothic at the body size. Do not bump them to `text-3xl`. Red ruled headings are gothic `text-2xl leading-tight`. The gap above each rule is `space-y-4` plus `pt-4` (2rem). Do not nest another `space-y-*` on those blocks. The Sinai note is Frank Ruhl `text-lg text-red text-justify`, not gothic. Relate figures (`6:5`, `19:18`, `3,000,000+`) use `CountRun` gate `rail` and wait for `--diagram-rail-y`.

Depart 0 when the article bottom (minus padding) is at `0.9vh`. Depart 1 when it is at `0.06vh`. Tablet close is `smoothstep((depart - 0.38) / 0.62)`. Effective spread is the opened spread times `1 - close`. Scrolling back restores the spread and the diagram.

`#commandments-horizontal` is `700vh`. `readHorizontal` in `src/lib/tablet-return.ts` owns that scroll. The first viewport eases the tablets apart (`PAIR_GAP_PX` is 168, split across the two inner edges) and draws the five arrows in `CommandmentLinks`, top to bottom. `#FD5466`, a head on both ends. Straight when the paired lines share a height, bowed down when they do not. The next five viewports are the essays. `HorizontalEssay` slides one card up from below, holds it in the center, then sends it out the top, then the next card. The words write on with a CSS fade once that card is held. The fade is a clock. It does not scrub with scroll. `HorizontalTitle` fades in with the arrow scroll: “How the tablets relate horizontally”, gothic `text-5xl`, cyan, `max-w-[34rem] px-6`, sitting just above the stones. It fades out as the section leaves. `#commandments-vertical` is still an empty `h-screen`. Vertical copy is on PDF page 5. Do not write it until asked.

`StructureNav` renders first in `Index`. Inline style `{ position: "fixed", top: 16, right: 16, left: "auto", zIndex: 40 }` and `dir="ltr"`. Icons are 16px (`h-4 w-4`), white, `gap-2`. Active `opacity-100`, inactive `opacity-35`. None are active on the hero, or once depart is at least `0.92` and the next chapter has not crossed `0.45vh`. A click calls `releaseStory` before scrolling. The jump waits one frame so the hero lock has cleared, then `scrollTo`s and dispatches `scroll`, or the scene stays on the old frame. Laws lands on `LAWS_JUMP`, the end of the diagram and the start of the spread. The tablets are still close. The spread has not begun. Horizontal and vertical scroll to those section ids.

## Locked choices

One object the whole time. Halves hinge on the outer edges. No PNG crossfade, no fire, no debris, no falling pieces. Flat `MeshBasicMaterial`. Ink stroke sits up-left of the fill (`SHIFT_X = -0.046`, `SHIFT_Y = 0.044`) and is a screen-pixel `Line`.

Numbers on the stones are 1–10 only, after the physical column. Commandment sentences stay on the chart.

Rejected and should stay gone: scroll slowdown / a read-rate, apart yaw that flattens the faces, dimension witness lines and end ticks, parking and shrinking the tablets at the top of the screen, a one-shot numbering clock, a full-bleed numbering chart, angled column headings, a legend that arrives after the commandments, 64px chart cells, row gap that shrinks the numbering panels.

## Files

- `src/pages/Index.tsx` — hero, lock, arrow, play clock, background, structure menu
- `src/lib/story-play.ts` — `seeking`, `active`, `done`, `progress`
- `src/lib/tablet-return.ts` — shared reentry, diagram, spread, depart
- `src/components/ScrollAnimation.tsx` — sticky canvas, apart, gather, letter-stop mouse, laws dock
- `src/components/TabletFold.tsx` — cube, hinges, crack, letters, numbers, dimension lines
- `src/components/PhysicalTablets.tsx` — column and stats
- `src/components/Numbering.tsx` — centered chart, abbreviations, legend, commandment lines
- `src/components/LoveDiagram.tsx` — 613 diagram
- `src/components/RelateLaws.tsx` — laws column
- `src/components/StructureNav.tsx` — three upper-right icons
- `src/components/CommandmentLinks.tsx` — five red arrows across the commandments
- `src/components/HorizontalTitle.tsx` — horizontal chapter title above the stones
- `src/components/HorizontalEssay.tsx` — the five pair essays, scrolled through the center one at a time
- `src/components/CountRun.tsx` — count-up for stat numbers
- `src/hooks/use-scroll-animation.tsx` — background progress only. Do not drive the scene with a second instance.
- `CLAUDE.md` — the spec to keep in sync if the sequence changes. The Outline section is the build map.
- `docs/ten-commandments-outline.pdf` — the journal outline the site is following
- `public/fonts/FrankRuhlLibre-Bold.ttf` — 3D letters and stone numbers
- `public/fonts/IBMPlexMono-Regular.ttf` — dimension labels only
- `public/lovable-uploads/` — drawings. Style reference only.

## Traps already hit

- A refresh used to restore a deep scroll, the lock held it, and the page was an empty cyan field (`#00C4E0` past the chart). Manual scroll restoration plus the top pin fixes that. Do not pin to the top after `storyPlay.done`, or the user cannot scroll back down.
- `finishStory` used to clamp scroll to the track, so the hero was unreachable. That clamp is gone.
- A fade of the hero, and a `fixed` canvas over the hero, hid the scroll down to the block. The arrow must move `window.scrollY`.
- One smoothstep across the whole block play made the crack and the letters feel linear and slow. Timing is per beat now.
- The physical column was `z-10` and covered the tablets when they returned to center. It is `z-0`.
- Gothic at the chart’s column size read as symbols. Those marks are Frank Ruhl. The commandment sentences are gothic `text-2xl`.
- `window.scrollTo` from script does not always notify listeners. The play clock dispatches `scroll` and `story-play`.
- `fixed right-5 top-5` on the structure menu rendered in normal flow at the upper left. The placement is an inline style.
- Cyan at `opacity-35` still looked lit. The icons are white. `opacity-100` is the active one. The hero shows none active.
- Adding `gap-y-3` and `py-1.5` inside the `h-1/3` board made the numbering panels shorter. Height has to grow (`h-3/5`) and the panels have to fill the row.
