# Ten Commandments

Scroll story. One cyan block cracks down the middle, the two halves hinge on their outer edges, and the inside faces turn toward the camera. Hebrew letters then write onto those faces. The motion is a Three.js scene in React Three Fiber, scrubbed by scroll. It is the same object the whole time. Do not crossfade the PNGs.

## Run

```bash
npm run dev
```

App: http://localhost:8080 (see `vite.config.ts`).

If Vite fails with `Cannot find module @rollup/rollup-darwin-arm64`, install that package and start again. Do not delete `package-lock.json` unless a reinstall is the only fix.

Stack: Vite, React 18, TypeScript, Tailwind, `three`, `@react-three/fiber@8`, `@react-three/drei@9`. Fiber 9 needs React 19, so stay on Fiber 8. shadcn/ui is in the repo and mostly unused by this page. Path alias `@` → `src`.

## Look

Tokens in `tailwind.config.ts`:

| Token | Hex | Use |
| --- | --- | --- |
| `dark-red` | `#261616` | Page at rest |
| `red` | `#FD5466` | Page once the cube is centered |
| `blue` | `#00E5FF` | Cube face, title accent |
| `light-red` | `#FDEEFF` | Hero type |

Type: `Grenze Gotisch` (`.gothic-text`) for the title, the red ruled headings, the scripture quotes, and the numbering commandment lines. `Frank Ruhl Libre` (`.hebrew-text`) for Hebrew on the page and for body copy. The 3D letters use `public/fonts/FrankRuhlLibre-Bold.ttf`.

The PNGs in `public/lovable-uploads/` are the style source (stroke `#1A100E`, cyan `#00E5FF`, writing face `#D7FBFF`). The ink frame sits up-left of the fill, so the page shows in that gap and the fill bleeds past the stroke on the bottom and right. Letters are dark with a white copy shifted down-left, the inset on the stone. The scene rebuilds that object in flat `MeshBasicMaterial`. No tone mapping, or the cyan washes out. Do not fade between those images.

## Scroll

`useScrollAnimation` reports `scrollY / (scrollHeight - innerHeight)` and only drives the background.

The page is the hero plus a track in `ScrollAnimation.tsx`. Scroll is locked on the hero. A reload returns there too. The arrow scrolls the page down to the closed block. That travel is a quick ease-out. The crack then zips, the split keeps its pace, and the Hebrew letters write on quickly. Each of those beats is eased, and they stay there. Clicking the arrow at the hero plays that opening again. They are not scrubbed. When the letters rest, scroll unlocks in both directions, including back to the hero. Further scroll moves through the Physical tablets column, the numbering chart, then the laws diagram and the relate column. The canvas stays sticky through that track. Three structure icons stay fixed at the upper right and jump to the laws, horizontal, and vertical chapters.

1. Hero, one viewport, no scroll. On load the Hebrew lines type on in reading order: right column top to bottom, then the left, each line right to left. The arrow scrolls down until the closed block is centered and the background reaches `#FD5466`. Crack, open, and letters then play and stop. Reduced motion shows those lines at once and jumps the opening to the letters.
2. After the letters, the track pins a `sticky top-0 h-screen` canvas. Scene progress stays `1`. `useFrame` lerps during the opening. Apart, the column, and the numbering chart still follow scroll. Scrolling back up reverses those later beats, then returns to the hero. The tablets stay at the letter stop.

Background color is scroll-linked in `Index.tsx` after the opening. It starts at `#261616` and must reach `#FD5466` as the closed block is revealed. No CSS transition on that color. It eases with smoothstep across all three channels. A later smoothstep, as `#numbering` enters, shifts that red toward `#00C4E0`. That field stays off the face cyan `#00E5FF`, or the cyan sides disappear.

`prefers-reduced-motion` shows the hero lines at once, drops the crack wobble, and jumps the opening to the letters. The later scrub stays.

## Beats

The opening progress is the play clock, `0` to `1`, owned by `TabletFold.tsx`. After the letters it stays at `1`.

1. **Square.** One closed block. Front is a `2.4 × 2.4` cyan square. Background hits `#FD5466` at that same moment.
2. **Crack** `0.08 → 0.26`. A zigzag draws down the seam. Three short snap marks sit above the top border and three below the bottom, clear of the frame. The block gives one short eased shake as the crack finishes, then holds still. No falling pieces.
3. **Open** `0.28 → 0.62`. The crack and the snap marks disappear as soon as the halves start to move. Each half rotates on its outer edge (left yaw negative, right yaw positive, about 48°) and slides outward so the cyan sides stay visible and a gap opens between the faces. The pale face that was pressed against the other half turns toward the camera. The old cyan front stays visible as the thick side. The block is pitched back 12° and the camera sits above it, so the top edge rises toward the near corner the same way the bottom edge drops.
4. **Letters** `0.64 → 1`. Alef through heh on the right face, then vav through yod on the left, one at a time, with a small scale pop. Not fire. Not a lettered PNG.
5. **Apart.** At the letter stop, a mouse icon sits below the tablets, in the ink color, with the wheel traveling down so scroll is available. Further scroll fades that mouse out, then eases the tablets sideways until about 56px remains between the text and each tablet. The slide keeps the letter-stop form, including the cyan side. A narrow full-justified column, “Physical tablets,” fades and rises one block at a time as each block reaches the reading position, and fades out again as it leaves the top of the screen. The Mohs stat follows the first paragraph. The size and weight stats follow the second. When the size numbers reach the reading position, small white monospace height, width, and depth lines blink onto the right tablet, sitting close to its edges, and hold until the scroll returns above them. Scrolling back closes the gap and fades the blocks out. Reduced motion shows the column at once.
6. **Numbering.** As the last of the physical column scrolls up past the tablets, they ease back to the open letter-stop. The hinges stay open. They do not shrink. Letters then pop into smaller 1–10, one at a time: left stone first, top to bottom (ו ז ח ט י become 1–5), then the right stone (א ב ג ד ה become 6–10). Further scroll lifts the pair up off the screen. “Numbering the ten” and the Decalogue intro scroll on alone. They then scale down and fade as the centered grid flips in by column, left to right. The board is `h-3/5 w-1/3`, centered, not full bleed. Column marks are the abbreviations T, R, LXX, P, L, A, C, in Frank Ruhl at `text-sm`. A legend to the left of the grid spells those marks out and flips in with the headers. Commandment lines are gothic `text-2xl leading-tight` on the right. `pl-10` on that column, plus the board `gap-x-2`, is the space between the grid and the text. Panels fill their rows (`gap-y-1.5`, no extra vertical padding). A taller board is what makes the panels taller. Extra row gap inside a fixed height makes them shorter. After every panel is visible, the commandment lines flip in from top to bottom. The chart scrubs with scroll. Scrolling back restores the letters, the wide gap, and the red field. Reduced motion shows the chart at once.
7. **Laws.** After the chart, `#tablet-return` brings the tablets back. Distances live in `src/lib/tablet-return.ts` and must stay shared: reentry `2` viewports, diagram `2.4`, spread `1`, relate column `7`. The love diagram is a fixed overlay (`z-[3]`, pointer-events none). Its lower box fill is `#261616`. The relate column scrolls under the diagram rail. It fades across the top `10vh` and again into the rail, and stays hidden below the rail. It does not enter from the bottom. Quotes are white gothic at body size. Red ruled headings are gothic `text-2xl leading-tight`, with `space-y-4` plus `pt-4` (2rem) above each rule. The Sinai note matches the cyan body: Frank Ruhl, `text-lg`, justified, color `red`. Stat numbers count up from 0 once, over 1100ms. Relate figures wait until they pass the rail. As the column leaves, the diagram is gone by depart `0.36`, then the tablets ease back together. Scrolling back restores the spread and the diagram. Reduced motion jumps the reentry and the diagram to shown, shows the final numbers at once, and still scrubs the spread. `#commandments-horizontal` and `#commandments-vertical` are empty screens after that. Do not invent their copy.
8. **Menu.** `StructureNav` is fixed at the upper right (`top: 16`, `right: 16`), three white 16px icons with an 8px gap. Inactive icons are `opacity-35`. The first lights on the laws chapter, the middle on horizontal, the last on vertical. On the hero, and after the laws chapter has departed, none are lit. A click releases the story lock and jumps to that chapter. Place it with inline `position: fixed`. `fixed right-*` was landing in normal flow at the upper left.

## Files

- `src/pages/Index.tsx` — hero, background color, structure menu
- `src/components/ScrollAnimation.tsx` — sticky canvas, scroll progress ref, laws dock
- `src/components/TabletFold.tsx` — the cube, hinges, crack, letters
- `src/components/PhysicalTablets.tsx` — the narrow column after the letters
- `src/components/Numbering.tsx` — centered numbering chart, abbreviations, legend
- `src/components/LoveDiagram.tsx` — the 613 diagram over the laws chapter
- `src/components/RelateLaws.tsx` — the column under that diagram
- `src/components/StructureNav.tsx` — the three icons at the upper right
- `src/components/CountRun.tsx` — stat numbers counting up from 0
- `src/lib/tablet-return.ts` — shared reentry, diagram, spread, and depart
- `src/hooks/use-scroll-animation.tsx` — scroll progress for the background only
- `src/index.css` — `.gothic-text`, `.hebrew-text`
- `tailwind.config.ts` — color tokens
- `public/fonts/FrankRuhlLibre-Bold.ttf` — 3D letter font
- `public/lovable-uploads/` — original drawings, style reference only

## Code

- Tailwind for page layout. The object is Three.js. Canvas is `pointer-events: none` so the page still scrolls. The diagram overlay is pointer-events none too. The structure menu is the control that stays clickable.
- Flat colors. `NoToneMapping` and sRGB output.
- Outlines are `Line` strokes in screen pixels so the weight stays even when a face turns. The stroke sits up-left of the fill.
- Hinges are the outer edges. Do not spin the halves around the crack.
- No debris, no fire, no image crossfade.
