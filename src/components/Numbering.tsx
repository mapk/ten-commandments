import { useEffect, useRef } from "react";

const TITLE = "Numbering the ten";

const INTRO =
  "The term “Ten Commandments” or, more accurately, “Decalogue” comes from the Hebrew aseret haddevarim, literally “the ten words” (Exodus 34:28; Deuteronomy 4:13; 10:4), though it was not commonly used before Clement of Alexandria in the second century. Although all traditions agree on the number ten, they differ slightly on the numbering and division of the material.";

const COLUMNS = [
  { mark: "T", name: "Jewish Talmud" },
  { mark: "R", name: "Reformed" },
  { mark: "LXX", name: "Septuagint" },
  { mark: "P", name: "Philo" },
  { mark: "L", name: "Lutherans" },
  { mark: "A", name: "Augustine" },
  { mark: "C", name: "Catechism of Catholic Church" },
] as const;

const LEGEND = [
  ["Jewish Talmud", "Jewish Talmud includes the prologue and combines the prohibition on deities and graven images."],
  ["Reformed", "Reformed Christians follows John Calvin’s Institutes of the Christian Religion."],
  ["Septuagint", "Septuagint, generally followed by Orthodox Christians."],
  ["Philo", "Philo, same as Septuagint but with the prohibitions on killing and adultery reversed."],
  ["Lutherans", "Lutherans follow Luther’s Large Catechism."],
  ["Augustine", "Augustine follows Talmud combining 3–6, but omits the prologue and divides coveting."],
  ["Catechism of Catholic Church", "Catechism of the Catholic Church, largely follows Augustine and omits the commandment about the image of God."],
] as const;

const LINES = [
  "I am the LORD thy God.",
  "Thou shalt have no other gods before me.",
  "Thou shalt not make unto thee any graven image.",
  "Thou shalt not take the name of the LORD in vain.",
  "Remember the sabbath day, to keep it holy.",
  "Honor thy father and mother.",
  "Thou shalt not murder.",
  "Thou shalt not commit adultery.",
  "Thou shalt not steal.",
  "Thou shalt not bear false witness against thy neighbor.",
  "Thou shalt not covet (neighbor’s house).",
  "Thou shalt not covet (neighbor’s wife).",
  "Thou shalt not covet (neighbor’s servants, animals, etc.).",
] as const;

type Tone = "red" | "cyan";

type Cell = { value: string; tone: Tone } | null;

const GRID: Cell[][] = [
  [
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    null,
    null,
    null,
    null,
    { value: "1", tone: "cyan" },
  ],
  [
    { value: "2", tone: "red" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
  ],
  [
    { value: "2", tone: "red" },
    { value: "2", tone: "red" },
    { value: "2", tone: "red" },
    { value: "2", tone: "red" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
    { value: "1", tone: "cyan" },
  ],
  [
    { value: "3", tone: "cyan" },
    { value: "3", tone: "cyan" },
    { value: "3", tone: "cyan" },
    { value: "3", tone: "cyan" },
    { value: "2", tone: "red" },
    { value: "2", tone: "red" },
    { value: "2", tone: "red" },
  ],
  [
    { value: "4", tone: "red" },
    { value: "4", tone: "red" },
    { value: "4", tone: "red" },
    { value: "4", tone: "red" },
    { value: "3", tone: "cyan" },
    { value: "3", tone: "cyan" },
    { value: "3", tone: "cyan" },
  ],
  [
    { value: "5", tone: "cyan" },
    { value: "5", tone: "cyan" },
    { value: "5", tone: "cyan" },
    { value: "5", tone: "cyan" },
    { value: "4", tone: "red" },
    { value: "4", tone: "red" },
    { value: "4", tone: "red" },
  ],
  [
    { value: "6", tone: "red" },
    { value: "6", tone: "red" },
    { value: "6", tone: "red" },
    { value: "7", tone: "cyan" },
    { value: "5", tone: "cyan" },
    { value: "5", tone: "cyan" },
    { value: "5", tone: "cyan" },
  ],
  [
    { value: "7", tone: "cyan" },
    { value: "7", tone: "cyan" },
    { value: "7", tone: "cyan" },
    { value: "6", tone: "red" },
    { value: "6", tone: "red" },
    { value: "6", tone: "red" },
    { value: "6", tone: "red" },
  ],
  [
    { value: "8", tone: "red" },
    { value: "8", tone: "red" },
    { value: "8", tone: "red" },
    { value: "8", tone: "red" },
    { value: "7", tone: "cyan" },
    { value: "7", tone: "cyan" },
    { value: "7", tone: "cyan" },
  ],
  [
    { value: "9", tone: "cyan" },
    { value: "9", tone: "cyan" },
    { value: "9", tone: "cyan" },
    { value: "9", tone: "cyan" },
    { value: "8", tone: "red" },
    { value: "8", tone: "red" },
    { value: "8", tone: "red" },
  ],
  [
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "9", tone: "cyan" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
  ],
  [
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "9", tone: "cyan" },
    { value: "9", tone: "cyan" },
  ],
  [
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
    { value: "10", tone: "red" },
  ],
];

const smoothstep = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

const toneClass = (tone: Tone) => (tone === "red" ? "text-[#FD5466]" : "text-[#3AD4E6]");

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const ROW_TRACKS = { gridTemplateRows: "minmax(0,1.15fr) repeat(13, minmax(0, 1fr))" } as const;

const HIDDEN = "opacity-0 [transform:rotateX(90deg)]";

const FLIP_DUR = 0.11;
const REACH = 240;
const STIFFNESS = 0.28;
const DAMPING = 0.66;

const panelStart = (column: number, row: number) => 0.24 + column * 0.042 + row * 0.006;

const GRID_READY = panelStart(6, 12) + FLIP_DUR;

type Bead = {
  el: HTMLElement;
  cell: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const Numbering = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const copy = () => root.querySelector<HTMLElement>("[data-copy]");
    const headers = () => root.querySelectorAll<HTMLElement>("[data-header]");
    const legend = () => root.querySelector<HTMLElement>("[data-legend]");
    const flips = () => root.querySelectorAll<HTMLElement>("[data-flip]");
    const commands = () => root.querySelectorAll<HTMLElement>("[data-command]");
    const grid = () => root.querySelector<HTMLElement>("[data-grid]");

    const paint = (node: HTMLElement, amount: number, transform: string) => {
      node.style.opacity = amount.toFixed(3);
      node.style.transform = transform;
    };

    const showBoard = () => {
      const intro = copy();
      if (intro) paint(intro, 0, "none");
      headers().forEach((node) => paint(node, 1, "none"));
      const key = legend();
      if (key) paint(key, 1, "none");
      flips().forEach((node) => paint(node, 1, "none"));
      commands().forEach((node) => paint(node, 1, "none"));
    };

    const beads: Bead[] = [];
    const mouse = { x: 0, y: 0, vx: 0, vy: 0, inside: false, lastT: 0 };
    let progress = 0;
    let frameId = 0;
    let running = false;

    const syncBeads = () => {
      const nodes = flips();
      if (beads.length === nodes.length) return;
      beads.length = 0;
      nodes.forEach((el) => {
        const cell = el.parentElement;
        if (!cell) return;
        beads.push({ el, cell, x: 0, y: 0, vx: 0, vy: 0 });
      });
    };

    const paintPanel = (node: HTMLElement, nudge: { x: number; y: number } | null) => {
      const column = Number(node.dataset.col);
      const row = Number(node.dataset.row);
      const amount = smoothstep(clamp((progress - panelStart(column, row)) / FLIP_DUR, 0, 1));
      if (!nudge || amount < 1) {
        paint(node, amount, `rotateX(${((1 - amount) * 90).toFixed(2)}deg)`);
        return;
      }
      const rotY = clamp(nudge.x * 2.15, -86, 86);
      const rotX = clamp(-nudge.y * 1.9, -58, 58);
      const rotZ = clamp(nudge.x * 0.36, -18, 18);
      const depth = Math.min(32, Math.hypot(nudge.x, nudge.y) * 0.5);
      paint(
        node,
        1,
        `translate3d(${nudge.x.toFixed(2)}px, ${nudge.y.toFixed(2)}px, ${depth.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`,
      );
    };

    const render = () => {
      const fade = smoothstep(clamp((progress - 0.18) / 0.26, 0, 1));
      const intro = copy();
      if (intro) paint(intro, 1 - fade, `scale(${(1 - fade * 0.42).toFixed(3)})`);

      const flipAt = (node: HTMLElement, start: number) => {
        const amount = smoothstep(clamp((progress - start) / FLIP_DUR, 0, 1));
        paint(node, amount, `rotateX(${((1 - amount) * 90).toFixed(2)}deg)`);
      };

      headers().forEach((node) => flipAt(node, 0.22 + Number(node.dataset.header) * 0.042));
      const key = legend();
      if (key) flipAt(key, 0.22);
      commands().forEach((node, index) => flipAt(node, 0.66 + index * 0.018));

      syncBeads();
      const ready = progress >= GRID_READY;
      const byEl = new Map(beads.map((bead) => [bead.el, bead]));
      flips().forEach((node) => {
        const bead = byEl.get(node);
        if (!ready && bead) {
          bead.x = 0;
          bead.y = 0;
          bead.vx = 0;
          bead.vy = 0;
          bead.cell.style.zIndex = "";
        }
        paintPanel(node, ready && bead ? bead : null);
      });
    };

    const step = () => {
      if (progress < GRID_READY) {
        running = false;
        return;
      }
      let energy = 0;
      beads.forEach((bead) => {
        const rect = bead.cell.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - mouse.x;
        const dy = rect.top + rect.height / 2 - mouse.y;
        const dist = Math.hypot(dx, dy) || 1;
        let tx = 0;
        let ty = 0;
        if (mouse.inside) {
          const falloff = Math.max(0, 1 - dist / REACH);
          const eased = falloff * falloff * (3 - 2 * falloff);
          tx = clamp(mouse.vx * 1.45 * eased + (dx / dist) * 42 * eased, -64, 64);
          ty = clamp(mouse.vy * 0.7 * eased + (dy / dist) * 22 * eased, -36, 36);
        }
        bead.vx += (tx - bead.x) * STIFFNESS;
        bead.vy += (ty - bead.y) * STIFFNESS;
        bead.vx *= DAMPING;
        bead.vy *= DAMPING;
        bead.x += bead.vx;
        bead.y += bead.vy;
        const shove = Math.hypot(bead.x, bead.y);
        bead.cell.style.zIndex = shove > 0.5 ? String(10 + Math.round(shove)) : "";
        energy = Math.max(energy, shove, Math.abs(bead.vx), Math.abs(bead.vy));
      });
      mouse.vx *= 0.72;
      mouse.vy *= 0.72;
      render();
      if (energy > 0.25 || mouse.inside) {
        frameId = requestAnimationFrame(step);
        return;
      }
      running = false;
    };

    const wake = () => {
      if (running || progress < GRID_READY) return;
      running = true;
      frameId = requestAnimationFrame(step);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (progress < GRID_READY) return;
      const now = performance.now();
      const dt = Math.max(8, now - mouse.lastT);
      if (mouse.lastT) {
        mouse.vx = clamp(((event.clientX - mouse.x) / dt) * 16.7, -54, 54);
        mouse.vy = clamp(((event.clientY - mouse.y) / dt) * 16.7, -54, 54);
      }
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      mouse.inside = true;
      mouse.lastT = now;
      wake();
    };

    const handlePointerLeave = () => {
      mouse.inside = false;
      mouse.lastT = 0;
      wake();
    };

    const update = () => {
      if (media.matches) {
        showBoard();
        return;
      }
      const travel = root.offsetHeight - window.innerHeight;
      progress = travel > 0 ? clamp(-root.getBoundingClientRect().top / travel, 0, 1) : 1;
      render();
      if (progress < GRID_READY) mouse.inside = false;
    };

    const panelGrid = grid();
    panelGrid?.addEventListener("pointermove", handlePointerMove);
    panelGrid?.addEventListener("pointerleave", handlePointerLeave);

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      panelGrid?.removeEventListener("pointermove", handlePointerMove);
      panelGrid?.removeEventListener("pointerleave", handlePointerLeave);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="numbering"
      className="relative z-0 h-[320vh] text-[#1A100E] [font-family:'Frank_Ruhl_Libre',serif]"
    >
      <div data-frame className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <div data-copy className="absolute inset-0 z-10 flex items-center justify-center px-6">
          <div className="mx-auto max-w-3xl origin-center">
            <h2 className="gothic-text mb-6 text-5xl leading-none">{TITLE}</h2>
            <p className="text-lg leading-7">
              The term “Ten Commandments” or, more accurately, “Decalogue” comes from the Hebrew{" "}
              <em>aseret haddevarim</em>, literally “the ten words” (Exodus 34:28; Deuteronomy 4:13; 10:4), though it
              was not commonly used before Clement of Alexandria in the second century. Although all traditions agree
              on the number ten, they differ slightly on the numbering and division of the material.
            </p>
          </div>
        </div>
        <div
          data-board
          className="relative z-20 grid h-3/5 w-1/3 min-h-0 grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)] grid-rows-[minmax(0,1fr)] gap-x-2 px-1 py-1 [perspective:1400px]"
        >
          <div className="sr-only">
            <p>{INTRO}</p>
            <dl>
              {LEGEND.map(([mark, gloss]) => (
                <div key={mark}>
                  <dt>{mark}</dt>
                  <dd>{gloss}</dd>
                </div>
              ))}
            </dl>
          </div>
          <dl
            data-legend
            className={`absolute right-full top-0 mr-6 flex h-full w-max flex-col justify-center gap-1.5 text-sm leading-none text-[#1A100E] ${HIDDEN}`}
          >
            {COLUMNS.map((column) => (
              <div key={column.mark} className="grid grid-cols-[2.25rem_auto] items-baseline gap-2">
                <dt className="font-semibold">{column.mark}</dt>
                <dd>{column.name}</dd>
              </div>
            ))}
          </dl>
          <div data-grid className="grid h-full min-h-0 grid-cols-7 gap-x-1.5 gap-y-1.5" style={ROW_TRACKS}>
            {COLUMNS.map((column, index) => (
              <span
                key={column.mark}
                data-header={index}
                className={`flex items-end justify-center px-0.5 pb-0.5 text-center text-sm font-semibold leading-none ${HIDDEN}`}
              >
                {column.mark}
              </span>
            ))}
            {LINES.map((line, row) =>
              GRID[row].map((cell, column) => (
                <div key={`${line}-${COLUMNS[column].mark}`} className="relative min-h-0 min-w-0 [container-type:size] [perspective:900px]">
                  {cell ? (
                    <span
                      data-flip
                      data-col={column}
                      data-row={row}
                      className={`flex h-full w-full items-center justify-center bg-[#261617] text-[clamp(0.4rem,62cqh,0.85rem)] font-semibold leading-none ${toneClass(cell.tone)} ${HIDDEN}`}
                    >
                      {cell.value}
                    </span>
                  ) : null}
                </div>
              )),
            )}
          </div>
          <div className="grid h-full min-h-0 gap-y-1.5 pl-10" style={ROW_TRACKS}>
            <div aria-hidden="true" />
            {LINES.map((line) => (
              <div key={line} className="min-h-0 [container-type:size]">
                <p
                  data-command
                  className={`gothic-text flex h-full items-center whitespace-nowrap text-2xl leading-tight text-[#1A100E] ${HIDDEN}`}
                >
                  {line}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Numbering;
