import { useEffect, useRef, type ReactNode } from "react";
import { CountDigit, CountRun } from "@/components/CountRun";

const TITLE = "Physical tablets";

const PARAGRAPHS = [
  "Jewish tradition suggests the two tablets were hewn from a perfect cube of sapphire. Sapphire is among the most durable naturally occurring elements in the world. The only natural item that can scratch a sapphire (9 of 10 on the Mohs scale) is a diamond (10 of 10 on the Mohs scale)... or the finger of God.",
  "The dimensions for each tablet were six handbreadths tall, six handbreadths wide, and three handbreadths deep. This makes each tablet perfectly square instead of the often visualized rectangle. Many of the items that God designed were square. The Holy of Holies in the Temple was square, the high priest's breastplate was square, the altar of burnt offerings was square, as was the altar of incense. Finally, the Great City, New Jerusalem, spoken of in the Revelation of John is a perfect square.",
  "Although the first set of tablets were broken by Moses, tradition states that God revealed a large deposit of sapphire under Moses' tent. Moses used this deposit to carve the second set of tablets, and was then permitted to keep the remaining sapphire.",
  "It is regularly explained that the first tablet contained the first five commandments while the other five commandments were written on the second tablet.",
  "The Torah describes “the tables were written on both their sides; on the one side and on the other were they written.” (Exodus 32:15) The Jewish sages suggest this means the writing was engraved through and through. As such, the words were clearly legible on one side and written in mirror writing on the other. There are two Hebrew letters, the מ and the ם, that are closed from all sides. The centers of these letters, Rav Chisda concludes, must have been miraculously suspended in place.",
  "Others teach that the writing was miraculously legible on each side — in other words, although the letters were engraved all the way through, they could nevertheless be read from right to left on both sides. Rabbeinu Bechayei explains that this is because the Torah can be understood on two levels, one revealed and one hidden.",
];

const smoothstep = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

const REVEAL_SHIFT = 20;

const Reveal = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div data-reveal className={className} style={{ opacity: 0, transform: `translateY(${REVEAL_SHIFT}px)` }}>
    {children}
  </div>
);

const StatRule = ({ children }: { children: ReactNode }) => (
  <div className="border-t border-[#1A100E] pt-2">{children}</div>
);

const statNumberClass = "gothic-text text-[8.25rem] leading-none text-light-red";
const statAsideClass = "gothic-text text-4xl leading-none";

const MohsStat = () => (
  <figure>
    <StatRule>
      <figcaption className="gothic-text text-2xl leading-tight">Sapphire on the Mohs scale of Hardness</figcaption>
      <CountRun values={[9, 10]} gate="screen" label="9 out of 10" className="mt-1 flex items-center gap-3">
        {(n) => (
          <>
            <CountDigit value={n[0]} final={9} className={statNumberClass} />
            <span className={statAsideClass}>out of</span>
            <CountDigit value={n[1]} final={10} className={statNumberClass} />
          </>
        )}
      </CountRun>
    </StatRule>
  </figure>
);

const SizeStat = () => (
  <div className="space-y-5">
    <figure>
      <StatRule>
        <figcaption className="gothic-text text-2xl leading-tight">Dimensions of each tablet in inches</figcaption>
        <CountRun
          values={[18, 18, 9]}
          gate="screen"
          label="18 tall, 18 wide, and 9 deep"
          dimensions
          className="mt-2 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center"
        >
          {(n) => (
            <>
              <CountDigit value={n[0]} final={18} className={`${statNumberClass} justify-self-center text-center`} />
              <span className="gothic-text px-2 text-4xl">×</span>
              <CountDigit value={n[1]} final={18} className={`${statNumberClass} justify-self-center text-center`} />
              <span className="gothic-text px-2 text-4xl">×</span>
              <CountDigit value={n[2]} final={9} className={`${statNumberClass} justify-self-center text-center`} />
            </>
          )}
        </CountRun>
        <div className="mt-1 grid grid-cols-[1fr_auto_1fr_auto_1fr] text-center text-sm">
          <span>tall</span>
          <span className="px-2" aria-hidden="true" />
          <span>wide</span>
          <span className="px-2" aria-hidden="true" />
          <span>deep</span>
        </div>
      </StatRule>
    </figure>
    <figure>
      <StatRule>
        <figcaption className="gothic-text text-2xl leading-tight">Approximate weight of each tablet</figcaption>
        <CountRun values={[145]} gate="screen" label="145 pounds" className="mt-1 flex items-baseline gap-3">
          {(n) => (
            <>
              <CountDigit value={n[0]} final={145} className={statNumberClass} />
              <span className={statAsideClass}>lbs.</span>
            </>
          )}
        </CountRun>
      </StatRule>
    </figure>
  </div>
);

const PhysicalTablets = () => {
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = articleRef.current;
    if (!root) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      const blocks = root.querySelectorAll<HTMLElement>("[data-reveal]");
      if (media.matches) {
        root.style.maskImage = "none";
        root.style.webkitMaskImage = "none";
        blocks.forEach((block) => {
          block.style.opacity = "1";
          block.style.transform = "none";
        });
        return;
      }

      const start = window.innerHeight * 0.98;
      const end = window.innerHeight * 0.86;
      const span = start - end;
      const exitBand = window.innerHeight * 0.1;
      const edge = -root.getBoundingClientRect().top;
      const mask = `linear-gradient(to bottom, transparent ${edge.toFixed(1)}px, #000 ${(edge + exitBand).toFixed(1)}px)`;
      root.style.maskImage = mask;
      root.style.webkitMaskImage = mask;
      blocks.forEach((block) => {
        const eased = span > 0 ? smoothstep((start - block.getBoundingClientRect().top) / span) : 1;
        block.style.opacity = eased.toFixed(3);
        block.style.transform = `translateY(${((1 - eased) * REVEAL_SHIFT).toFixed(2)}px)`;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <article
      ref={articleRef}
      id="physical-column"
      className="pointer-events-auto relative z-0 mx-auto w-full max-w-[34rem] px-6 pb-[45vh] pt-8 text-[#1A100E] [font-family:'Frank_Ruhl_Libre',serif]"
    >
      <div className="sr-only">
        <h2>Physical tablets</h2>
        <p>{PARAGRAPHS[0]}</p>
        <p>Sapphire on the Mohs scale of Hardness, 9 out of 10.</p>
        <p>{PARAGRAPHS[1]}</p>
        <p>Dimensions of each tablet in inches: 18 tall, 18 wide, and 9 deep. Approximate weight of each tablet: 145 lbs.</p>
        {PARAGRAPHS.slice(2).map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>
      <div aria-hidden="true">
        <Reveal>
          <h2 className="gothic-text mb-6 text-5xl leading-none">{TITLE}</h2>
        </Reveal>
        <div className="space-y-4 text-lg leading-6">
          {PARAGRAPHS.map((paragraph, index) => (
            <div key={paragraph.slice(0, 24)} className="space-y-4">
              <Reveal>
                <p className="text-justify">{paragraph}</p>
              </Reveal>
              {index === 0 ? (
                <Reveal>
                  <MohsStat />
                </Reveal>
              ) : null}
              {index === 1 ? (
                <Reveal>
                  <SizeStat />
                </Reveal>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export default PhysicalTablets;
