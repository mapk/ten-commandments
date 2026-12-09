# Ten Commandments

A scroll story about the tablets of the Ten Commandments. One cyan block cracks down the middle, the two halves swing open on their outer edges, and the Hebrew letters write onto the inside faces. As you keep scrolling, a short piece on the physical tablets follows, then a chart of how different traditions number the ten.

![cubesplit](https://github.com/user-attachments/assets/23553059-5e5a-47aa-9b1e-cf50032dc233)

## How it plays

1. **Hero.** Title on a dark red page. Scroll is locked here.
2. **Opening.** Click the arrow. The page moves down to the closed block and turns red. Then the block cracks, opens, and the letters write on. This part plays on its own and isn't tied to scroll.
3. **Physical tablets.** When the letters stop, scroll unlocks. The tablets slide apart, and a narrow column about their stone, size, and weight scrolls between them.
4. **Numbering.** The letters turn into the numbers 1–10. The tablets lift away, and a chart compares how each tradition splits the commandments.

Scrolling back up runs the later steps in reverse and returns you to the hero. With `prefers-reduced-motion` on, the opening skips straight to the letters.

The animation is one Three.js object the whole way through. It doesn't fade between images.

## Run it

Needs Node 18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:8080.

If Vite fails with `Cannot find module @rollup/rollup-darwin-arm64`, run `npm install @rollup/rollup-darwin-arm64` and start again.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the production site into `dist/` |
| `npm run preview` | Serves the built site |
| `npm run lint` | Runs ESLint |

## Stack

- Vite, React 18, TypeScript
- Tailwind CSS
- `three` with `@react-three/fiber` 8 and `@react-three/drei` 9. Fiber 9 needs React 19, so this project stays on Fiber 8.

## Where things live

| Path | What's there |
| --- | --- |
| `src/pages/Index.tsx` | Hero and the scroll-linked background color |
| `src/components/ScrollAnimation.tsx` | Sticky canvas and scroll tracking |
| `src/components/TabletFold.tsx` | The block, crack, hinges, and 3D letters |
| `src/components/PhysicalTablets.tsx` | The column about the physical tablets |
| `src/components/Numbering.tsx` | The numbering chart and its key |
| `tailwind.config.ts` | Color tokens |
| `public/fonts/` | Fonts for the title, 3D letters, and stats |
| `public/lovable-uploads/` | Original drawings, kept as the style reference |

## Look

| Color | Hex | Used for |
| --- | --- | --- |
| Dark red | `#261616` | Page at rest |
| Red | `#FD5466` | Page once the block is centered |
| Cyan | `#00E5FF` | Tablet sides, title accent |
| Light pink | `#FDEEFF` | Hero text |

Title type is Grenze Gotisch. Hebrew is Frank Ruhl Libre.

For the full animation spec, including timings and the rules for each step, see [`CLAUDE.md`](CLAUDE.md).
