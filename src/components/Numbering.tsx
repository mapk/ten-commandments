import { useEffect, useRef } from "react";

const TITLE = "Numbering the ten";

const INTRO =
  "The term “Ten Commandments” or, more accurately, “Decalogue” comes from the Hebrew aseret haddevarim, literally “the ten words” (Exodus 34:28; Deuteronomy 4:13; 10:4), though it was not commonly used before Clement of Alexandria in the second century. Although all traditions agree on the number ten, they differ slightly on the numbering and division of the material.";

const COLUMNS = ["T", "R", "LXX", "P", "L", "A", "C"] as const;

const LEGEND = [
  ["T", "Jewish Talmud includes the prologue and combines the prohibition on deities and graven images."],
  ["R", "Reformed Christians follows John Calvin’s Institutes of the Christian Religion."],
  ["LXX", "Septuagint, generally followed by Orthodox Christians."],
  ["P", "Philo, same as Septuagint but with the prohibitions on killing and adultery reversed."],
  ["L", "Lutherans follow Luther’s Large Catechism."],
  ["A", "Augustine follows Talmud combining 3–6, but omits the prologue and divides coveting."],
  ["C", "Catechism of the Catholic Church, largely follows Augustine and omits the commandment about the image of God."],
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
  "Thou shalt not covet (neighbor’s servants, animals or anything else).",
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

const PANEL = "h-9 w-9";

const Numbering = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = root.querySelector<HTMLElement>("[data-frame]");
    const copy = () => root.querySelector<HTMLElement>("[data-copy]");
    const headers = () => root.querySelectorAll<HTMLElement>("[data-header]");
    const flips = () => root.querySelectorAll<HTMLElement>("[data-flip]");
    const commands = () => root.querySelectorAll<HTMLElement>("[data-command]");
    const legendItems = () => root.querySelectorAll<HTMLElement>("[data-legend-item]");

    const paint = (node: HTMLElement, amount: number, transform: string) => {
      node.style.opacity = amount.toFixed(3);
      node.style.transform = transform;
    };

    const paintFlip = (node: HTMLElement, elapsed: number, start: number, duration: number) => {
      const amount = smoothstep(clamp((elapsed - start) / duration, 0, 1));
      paint(node, amount, `rotateX(${((1 - amount) * 90).toFixed(2)}deg)`);
    };

    const showBoard = () => {
      headers().forEach((node) => paint(node, 1, "none"));
      flips().forEach((node) => paint(node, 1, "none"));
      commands().forEach((node) => paint(node, 1, "none"));
      legendItems().forEach((node) => paint(node, 1, "none"));
    };

    let frameId = 0;
    let hold = 0;
    let played = false;

    const playBoard = () => {
      if (played) return;
      played = true;
      const intro = copy();
      if (media.matches) {
        if (intro) paint(intro, 0, "none");
        showBoard();
        return;
      }
      const sideLead = 160 + 6 * 130 + 12 * 26 + 300 + 140;
      const startedAt = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startedAt;
        const fade = smoothstep(clamp(elapsed / 780, 0, 1));
        if (intro) paint(intro, 1 - fade, `scale(${(1 - fade * 0.36).toFixed(3)})`);
        headers().forEach((node) => {
          const column = Number(node.dataset.header);
          paintFlip(node, elapsed, 40 + column * 130, 280);
        });
        flips().forEach((node) => {
          const column = Number(node.dataset.col);
          const row = Number(node.dataset.row);
          paintFlip(node, elapsed, 160 + column * 130 + row * 26, 300);
        });
        commands().forEach((node, index) => {
          paintFlip(node, elapsed, sideLead + index * 90, 320);
        });
        legendItems().forEach((node, index) => {
          paintFlip(node, elapsed, sideLead + index * 90, 320);
        });
        const sideCount = Math.max(commands().length, legendItems().length);
        if (elapsed < sideLead + sideCount * 90 + 320) frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    };

    if (media.matches) {
      const intro = copy();
      if (intro) paint(intro, 0, "none");
      showBoard();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || media.matches) return;
        observer.disconnect();
        hold = window.setTimeout(playBoard, 1100);
      },
      { threshold: 0.82 },
    );
    if (frame && !media.matches) observer.observe(frame);

    return () => {
      observer.disconnect();
      window.clearTimeout(hold);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="numbering"
      className="relative z-0 text-[#1A100E] [font-family:'Frank_Ruhl_Libre',serif]"
    >
      <div className="relative h-[170vh]">
        <div data-frame className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-4">
          <div data-copy className="relative z-10 mx-auto max-w-3xl origin-center px-4">
            <h2 className="gothic-text mb-6 text-5xl leading-none">{TITLE}</h2>
            <p className="text-lg leading-7">
              The term “Ten Commandments” or, more accurately, “Decalogue” comes from the Hebrew{" "}
              <em>aseret haddevarim</em>, literally “the ten words” (Exodus 34:28; Deuteronomy 4:13; 10:4), though it
              was not commonly used before Clement of Alexandria in the second century. Although all traditions agree
              on the number ten, they differ slightly on the numbering and division of the material.
            </p>
          </div>
          <div data-board className="absolute inset-0 flex items-center">
        <p className="sr-only">{INTRO}</p>
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-8 gap-y-1.5 px-4 [perspective:1400px]">
          <aside
            className="col-start-1 row-start-1 w-full max-w-[13.5rem] justify-self-end self-center pr-2 text-[12px] leading-snug"
            style={{ gridRow: "1 / span 14" }}
          >
            <dl className="space-y-2.5">
              {LEGEND.map(([mark, gloss]) => (
                <div key={mark} data-legend-item style={{ opacity: 0, transform: "rotateX(90deg)" }}>
                  <dt className="text-sm font-semibold leading-none">{mark}</dt>
                  <dd className="mt-0.5">{gloss}</dd>
                </div>
              ))}
            </dl>
          </aside>
          <div className="col-start-2 row-start-1 grid grid-cols-7 gap-1.5">
            {COLUMNS.map((column, index) => (
              <span
                key={column}
                data-header={index}
                className={`${PANEL} text-center text-sm font-semibold leading-[2.25rem]`}
                style={{ opacity: 0, transform: "rotateX(90deg)" }}
              >
                {column}
              </span>
            ))}
          </div>
          {LINES.map((line, row) => (
            <div key={line} className="contents">
              <div className="col-start-2 grid grid-cols-7 gap-1.5" style={{ gridRow: row + 2 }}>
                {GRID[row].map((cell, column) => (
                  <div key={COLUMNS[column]} className={`${PANEL} [perspective:800px]`}>
                    {cell ? (
                      <span
                        data-flip
                        data-col={column}
                        data-row={row}
                        className={`flex ${PANEL} items-center justify-center bg-[#261617] text-base font-semibold leading-none ${toneClass(cell.tone)}`}
                        style={{ opacity: 0, transform: "rotateX(90deg)" }}
                      >
                        {cell.value}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
              <p
                data-command
                className="gothic-text col-start-3 flex h-9 max-w-sm items-center justify-self-start self-center text-sm leading-tight"
                style={{ gridRow: row + 2, opacity: 0, transform: "rotateX(90deg)" }}
              >
                {line}
              </p>
            </div>
          ))}
        </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Numbering;
