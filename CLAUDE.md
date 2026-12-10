# Ten Commandments

Scroll story. One cyan block cracks down the middle, the two halves hinge on their outer edges, and the inside faces turn toward the camera. Hebrew letters then write onto those faces. The motion is a Three.js scene in React Three Fiber, scrubbed by scroll. It is the same object the whole time. Do not crossfade the PNGs.

The journal outline is `docs/ten-commandments-outline.pdf`. Built through the laws chapter. Next is the horizontal chapter. Evolution of Hebrew is skipped on purpose. Do not add it.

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

The page is the hero plus a track in `ScrollAnimation.tsx`. Scroll is locked on the hero. A reload returns there too. The arrow scrolls the page down to the closed block. That travel is a quick ease-out. The crack then zips, the split keeps its pace, and the Hebrew letters write on quickly. Each of those beats is eased, and they stay there. Clicking the arrow at the hero plays that opening again. They are not scrubbed. When the letters rest, scroll unlocks in both directions, including back to the hero. Further scroll moves through the Physical tablets column, the numbering chart, then the laws diagram and the relate column. Horizontal is the next scroll: the tablets ease apart a little, then the red arrows draw. Vertical is still an empty landing. Later outline chapters are not in the page yet. The canvas stays sticky through that track. Three structure icons stay fixed at the upper right and jump to the laws, horizontal, and vertical chapters.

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
7. **Laws.** After the chart, `#tablet-return` brings the tablets back from the left and right at mid height. They do not enter from the top corners. Distances live in `src/lib/tablet-return.ts` and must stay shared: reentry `2` viewports, diagram `2.4`, spread `1`, relate column `3.4`. The love diagram is a fixed overlay (`z-[3]`, pointer-events none). Its lower box fill is `#261616`. The relate column scrolls under the diagram rail. It fades across the top `10vh` and again into the rail, and stays hidden below the rail. It does not enter from the bottom. Quotes are white gothic at body size. Red ruled headings are gothic `text-2xl leading-tight`, with `space-y-4` plus `pt-4` (2rem) above each rule. The Sinai note matches the cyan body: Frank Ruhl, `text-lg`, justified, color `red`. Stat numbers count up from 0 once, over 1100ms. Relate figures wait until they pass the rail. As the column leaves, the diagram is gone by depart `0.36`, then the tablets ease back together. Scrolling back restores the spread and the diagram. Reduced motion jumps the reentry and the diagram to shown, shows the final numbers at once, and still scrubs the spread. `#commandments-vertical` is an empty screen after the arrows. Its copy is in the outline. Do not write it until asked, and do not invent copy that is not on that page.
8. **Horizontal.** `#commandments-horizontal` is `700vh`. The first viewport eases the open tablets apart until `168px` more gap sits between the inner edges, then draws five `#FD5466` arrows, top to bottom. Each arrow joins a left commandment to the matching right commandment, a head on both ends. The line is straight when the two lines share a height, and bows down when they do not. The next five viewports bring the pair essays through the center, one at a time. Each card slides up from below, holds in the center, then leaves through the top. Once a card is held, its words write on by themselves on a clock. That write-on does not follow the scroll. Scrolling back down off the hold clears the words, and the next settle writes them again. Reduced motion shows the gap and all five arrows at once, and shows a card’s words at once once the card is held. “How the tablets relate horizontally” fades in above the stones, gothic `text-5xl`, cyan, inside the same `max-w-[34rem] px-6` column as the other titles. It leaves as the chapter scrolls away.
9. **Menu.** `StructureNav` is fixed at the upper right (`top: 16`, `right: 16`), three white 16px icons with an 8px gap. Inactive icons are `opacity-35`. The first lights on the laws chapter, the middle on horizontal, the last on vertical. On the hero, and after the laws chapter has departed, none are lit. A click releases the story lock and jumps to that chapter. Place it with inline `position: fixed`. `fixed right-*` was landing in normal flow at the upper left.

## Outline

Source: `docs/ten-commandments-outline.pdf`. Nine pages. The subtitle is “Structure • Patterns • Relationships.” Page order is the scroll order. A PDF spread that the site already split stays split.

| PDF | Chapter | Status |
| --- | --- | --- |
| 1 | Hero. Title, then the Decalogue in Hebrew, two columns. | Done |
| 2 | Physical tablets. Sapphire cube, handbreadths, second set, which five on which stone, writing through the stone. | Done |
| 3 left | Evolution of Hebrew. Pictographic, Paleo-Hebrew, DSS Hebrew, Modern Hebrew, Exodus 20. | Skipped on purpose. Do not build. |
| 3 right | Numbering the ten. Traditions T, R, LXX, P, L, A, C. | Done |
| 4 | How the tablets relate to the other laws. Love God, 613, Love Neighbor. | Done |
| 5 left | How the tablets relate, horizontally. The scroll eases the tablets apart, draws the five red arrows, then slides each pair’s essay through the center. | Done |
| 5 right | How the five principles relate, vertically. | Not started. After horizontal. |
| 6 | Subject of Law. 34 subjects the 613 tie to, word counts, laws by book, seven things before creation, New Testament counts. | Not started. |
| 7 | Which laws are applicable to you? | Not started. |
| 8 | Blank on purpose. | Leave it empty. |
| 9 | About the author. About the project. | Not started. |

The menu still has three icons: laws, horizontal, vertical. Later chapters have no icon yet. Do not add one until asked.

**Horizontal** (`#commandments-horizontal`). Five pairs. Each pair is one vertical commandment with one horizontal commandment, a short argument, then a principle.

1. 1st, I am the LORD thy God, with 6th, Thou shalt not murder. Principle: Do not do away with others. Murder is concrete. Ignoring is abstract.
2. 2nd, Thou shalt have no other gods before me, with 7th, Thou shalt not commit adultery. Principle: Do not betray relationships. Marriage is horizontal. Worship is vertical.
3. 3rd, Thou shalt not take God’s name in vain, with 8th, Thou shalt not steal. Principle: Do not violate another’s persona. The body is concrete self-expression. The name is abstract.
4. 4th, Remember the sabbath day, with 9th, Thou shalt not bear false witness. Principle: Safeguard the truth.
5. 5th, Honor thy father and mother, with 10th, Thou shalt not covet. Principle: Do not do away with self.

**Vertical** (`#commandments-vertical`). The same five principles, in that order, then the closing: the ten begin with “Do not do away with others” and end with “Do not do away with self.” The first four principles are about not violating another person or God. The last points back to you. Self-esteem follows from loving God.

On the PDF these two chapters share one spread, and the word “Structures” sits at the bottom of that spread. The site already gave them two chapters and two menu icons. Keep that split.

**Subjects of law** (page 6). Not in the page yet. The heading is Subject of Law. 34 is the number of subjects the 613 laws are tied to.

- Subjects and counts: Torah God 10, Poor & Unfortunate 13, Dietary Laws 27, Court & Judicial 36, Torah 6, Gentiles 6, Business Practices 14, Injuries & Damages 4, Signs & Symbols 5, Marriage, Divorce, & Family 23, Employees, Servants, & Slaves 19, Property & Property Rights 11, Prayers & Blessings 4, Forbidden Sexual Relations 25, Vows, Oaths, & Swearing 7, Criminal Laws 7, Love & Brotherhood 14, Times & Seasons 36, Sabbatical & Jubilee 17, Punishment & Restitution 24, Prophecy 3, Idolatry & Idolaters 46, Agriculture & Animals 7, The Firstborn 4, Tithes & Taxes 24, Clothing 3, Kohanim & Levites 30, Temple, Sanctuary, & Sacred Objects 33, Sacrifices & Offerings 102, Ritual Purity & Impurity 16, Lepers & Leprosy 4, The King 7, Nazarites 10, Wars 16. 34 subjects. Total laws: 613.
- Laws per book: Genesis 2, Exodus 109, Leviticus 243, Numbers 57, Deuteronomy 202.
- Words in the Torah: 2,301,262. Genesis 660,051. Exodus 491,058. Leviticus 323,900. Numbers 444,851. Deuteronomy 381,402.
- “The Word of the LORD came unto” the prophets listed on that page. The count on the page is 107.
- Seven things existed before the heavens and the earth: the Torah (Proverbs 8:22), the Divine Throne (Psalm 93:2), Paradise (Genesis 2:8), Hell or Tophet (Isaiah 30:33), the Celestial Sanctuary (Jeremiah 17:12), the Name of the Messiah (Psalm 72:17), and Repentance (Psalm 90:2-3).
- Times obedience to the law is related to everlasting life in the New Testament: 6. Matthew 5:19, Matthew 19:16-21, Mark 10:17-21, Luke 18:18-22, John 12:50, Revelation 14:12.
- Times obedience to the law is related to knowing God in the New Testament: 7. John 15:10, 1 John 2:3-4, 1 John 3:22-24, 1 John 5:2-3, 2 John 1:6.
- Yeshua is the Torah come to provide direction to His people - Israel. The Matthew 4:4 quote follows that sentence.

**Which laws are applicable to you?** (page 7). Three groups.

- Laws applicable to most people: 281. Dietary restrictions, laws about God, the poor, business, clothing, Gentiles, prophecy, brotherhood, times and seasons, and the rest of that list.
- Laws applicable to very few people and only under specific circumstances: 143.
- Laws incapable of being kept today: 189. Priesthood, Temple, tithes, taxes, sacrifices and offerings. Also judges imparting punishment and restitution.

**About** (page 9). About the author: Mark Uraine, designer, transfer of information, open source, Hebraic and Biblical concepts. About the project: a journal of the relationships in the structure of the Ten Commandments. The PDF says the journal is typeset in Grenze Gotisch and Noto Sans. The site uses Grenze Gotisch and Frank Ruhl Libre. Keep Frank Ruhl Libre.

## Files

- `src/pages/Index.tsx` — hero, background color, structure menu
- `src/components/ScrollAnimation.tsx` — sticky canvas, scroll progress ref, laws dock
- `src/components/TabletFold.tsx` — the cube, hinges, crack, letters
- `src/components/PhysicalTablets.tsx` — the narrow column after the letters
- `src/components/Numbering.tsx` — centered numbering chart, abbreviations, legend
- `src/components/LoveDiagram.tsx` — the 613 diagram over the laws chapter
- `src/components/RelateLaws.tsx` — the column under that diagram
- `src/components/StructureNav.tsx` — the three icons at the upper right
- `src/components/CommandmentLinks.tsx` — the five red arrows between the commandments
- `src/components/CountRun.tsx` — stat numbers counting up from 0
- `src/lib/tablet-return.ts` — shared reentry, diagram, spread, and depart
- `src/hooks/use-scroll-animation.tsx` — scroll progress for the background only
- `src/index.css` — `.gothic-text`, `.hebrew-text`
- `tailwind.config.ts` — color tokens
- `public/fonts/FrankRuhlLibre-Bold.ttf` — 3D letter font
- `public/lovable-uploads/` — original drawings, style reference only
- `docs/ten-commandments-outline.pdf` — journal outline. What is built, what is next, what was skipped.

## Code

- Tailwind for page layout. The object is Three.js. Canvas is `pointer-events: none` so the page still scrolls. The diagram overlay is pointer-events none too. The structure menu is the control that stays clickable.
- Flat colors. `NoToneMapping` and sRGB output.
- Outlines are `Line` strokes in screen pixels so the weight stays even when a face turns. The stroke sits up-left of the fill.
- Hinges are the outer edges. Do not spin the halves around the crack.
- No debris, no fire, no image crossfade.
