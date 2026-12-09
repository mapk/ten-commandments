import React, { useEffect, useRef, useState } from "react";
import ScrollAnimation from "@/components/ScrollAnimation";
import StructureNav from "@/components/StructureNav";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { storyPlay } from "@/lib/story-play";
import { cn } from "@/lib/utils";

storyPlay.seeking = false;
storyPlay.active = false;
storyPlay.done = false;
storyPlay.progress = 0;
if (typeof history !== "undefined") history.scrollRestoration = "manual";

const APPROACH_MS = 480;
const LEAD_MS = 100;
const CRACK_MS = 400;
const OPEN_MS = 1650;
const LETTERS_MS = 880;
const STORY_MS = LEAD_MS + CRACK_MS + OPEN_MS + LETTERS_MS;
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
const GLYPH_MS = 55;
const LINE_GAP_MS = 160;
const TYPE_START_MS = 240;

type SegmenterCtor = new (
  locales?: string,
  options?: { granularity?: "grapheme" },
) => { segment: (input: string) => Iterable<{ segment: string }> };

type HeroLine = { phrase: string; glyphs: string[] };

const graphemesOf = (value: string) => {
  const Segmenter = (Intl as { Segmenter?: SegmenterCtor }).Segmenter;
  if (!Segmenter) return Array.from(value);
  return [...new Segmenter("he", { granularity: "grapheme" }).segment(value)].map((part) => part.segment);
};

const heroLine = (phrase: string): HeroLine => ({ phrase, glyphs: graphemesOf(phrase) });

// Right tablet is read first, top to bottom. Left tablet follows.
const FIRST_TABLET = [
  "אָנכִי יְהוָה",
  "לֹֽ֣א יִהְיֶֽה",
  "לֹ֥א תִשָּׂ֛א",
  "זָכ֛וֹר֩ אֶת",
  "כַּבֵּ֥ד אֶת",
].map(heroLine);

const SECOND_TABLET = [
  "לֹ֥֖א תִּֿרְצָ֖͏ֽח",
  "לֹ֣֖א תִּֿנְאָ֑͏ֽף",
  "לֹ֣֖א תִּֿגְנֹֽ֔ב",
  "לֹֽא תַעֲנֶ֥ה",
  "לֹ֥א תַחְמֹ֖ד",
].map(heroLine);

const HERO_LINES = [...FIRST_TABLET, ...SECOND_TABLET];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TypedHebrewLine = ({ line, count }: { line: HeroLine; count: number }) => (
  <p aria-label={line.phrase} className="hebrew-text whitespace-nowrap text-right">
    <span aria-hidden="true">
      {line.glyphs.map((glyph, index) => (
        <span key={`${index}-${glyph}`} className={cn(index >= count && "opacity-0")}>
          {glyph}
        </span>
      ))}
    </span>
  </p>
);

const HebrewHero = () => {
  const [shown, setShown] = useState<number[]>(() =>
    prefersReducedMotion() ? HERO_LINES.map((line) => line.glyphs.length) : HERO_LINES.map(() => 0),
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setShown(HERO_LINES.map((line) => line.glyphs.length));
      return;
    }

    let line = 0;
    let glyph = 0;
    let timer = 0;
    let cancelled = false;

    const step = () => {
      if (cancelled || line >= HERO_LINES.length) return;
      glyph += 1;
      const lineIndex = line;
      const count = glyph;
      setShown((current) => {
        const next = current.slice();
        next[lineIndex] = count;
        return next;
      });
      if (glyph < HERO_LINES[line].glyphs.length) {
        timer = window.setTimeout(step, GLYPH_MS);
        return;
      }
      line += 1;
      glyph = 0;
      timer = window.setTimeout(step, LINE_GAP_MS);
    };

    timer = window.setTimeout(step, TYPE_START_MS);

    const handleMotionChange = () => {
      if (!media.matches) return;
      cancelled = true;
      window.clearTimeout(timer);
      setShown(HERO_LINES.map((item) => item.glyphs.length));
    };
    media.addEventListener("change", handleMotionChange);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      media.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div className="mb-12 flex flex-row gap-12 text-2xl text-red">
      <div className="flex flex-col gap-2">
        {SECOND_TABLET.map((line, index) => (
          <TypedHebrewLine key={line.phrase} line={line} count={shown[FIRST_TABLET.length + index] ?? 0} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {FIRST_TABLET.map((line, index) => (
          <TypedHebrewLine key={line.phrase} line={line} count={shown[index] ?? 0} />
        ))}
      </div>
    </div>
  );
};

const lockPage = () => {
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
};

const unlockPage = () => {
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
};

const DARK_RED = { r: 0x26, g: 0x16, b: 0x16 };
const RED = { r: 0xfd, g: 0x54, b: 0x66 };
const FIELD_CYAN = { r: 0x00, g: 0xc4, b: 0xe0 };

const mixChannel = (from: number, to: number, amount: number) =>
  Math.round(from + (to - from) * amount);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const easeOutCubic = (value: number) => 1 - (1 - clamp01(value)) ** 3;

const easeOutQuart = (value: number) => 1 - (1 - clamp01(value)) ** 4;

const easeOutQuad = (value: number) => 1 - (1 - clamp01(value)) ** 2;

// Closed block, a fast crack, the split at its current pace, then the letters.
const storyProgress = (elapsed: number) => {
  if (elapsed <= LEAD_MS) return (elapsed / LEAD_MS) * 0.08;
  let time = elapsed - LEAD_MS;
  if (time <= CRACK_MS) return 0.08 + easeOutQuart(time / CRACK_MS) * 0.18;
  time -= CRACK_MS;
  if (time <= OPEN_MS) return 0.26 + (time / OPEN_MS) * 0.36;
  time -= OPEN_MS;
  return 0.62 + easeOutQuad(time / LETTERS_MS) * 0.38;
};

const Index = () => {
  const { scrollProgress } = useScrollAnimation();
  const [backgroundColor, setBackgroundColor] = useState<string>("#261616");
  const playFrameRef = useRef(0);

  const finishStory = () => {
    if (storyPlay.done) return;
    window.clearInterval(playFrameRef.current);
    storyPlay.progress = 1;
    storyPlay.seeking = false;
    storyPlay.active = false;
    storyPlay.done = true;
    unlockPage();
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("story-play"));
  };

  useEffect(() => {
    lockPage();
    const pinTop = () => {
      if (storyPlay.seeking || storyPlay.active || storyPlay.done || window.scrollY <= 0) return;
      window.scrollTo(0, 0);
    };
    pinTop();
    const blockScroll = (event: Event) => {
      if (!storyPlay.done) event.preventDefault();
    };
    const blockKeys = (event: KeyboardEvent) => {
      if (storyPlay.done || !SCROLL_KEYS.has(event.key)) return;
      if ((event.key === " " || event.key === "Enter") && event.target instanceof HTMLElement && event.target.closest("button")) return;
      event.preventDefault();
    };
    window.addEventListener("scroll", pinTop);
    window.addEventListener("pageshow", pinTop);
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", blockKeys);
    return () => {
      window.clearInterval(playFrameRef.current);
      unlockPage();
      window.removeEventListener("scroll", pinTop);
      window.removeEventListener("pageshow", pinTop);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockKeys);
    };
  }, []);

  const handlePlay = () => {
    if (storyPlay.seeking || storyPlay.active) return;
    storyPlay.done = false;
    storyPlay.active = false;
    storyPlay.progress = 0;
    storyPlay.seeking = true;
    lockPage();
    window.dispatchEvent(new Event("story-play"));
    const track = document.getElementById("tablet-track");
    const target = track ? track.getBoundingClientRect().top + window.scrollY : window.innerHeight;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      storyPlay.seeking = false;
      window.scrollTo(0, target);
      finishStory();
      return;
    }
    const from = window.scrollY;
    const startTime = performance.now();
    let phase: "approach" | "story" = "approach";
    let storyStart = 0;

    playFrameRef.current = window.setInterval(() => {
      if (storyPlay.done) {
        window.clearInterval(playFrameRef.current);
        return;
      }
      const now = performance.now();
      if (phase === "approach") {
        const amount = Math.min(1, (now - startTime) / APPROACH_MS);
        window.scrollTo(0, from + (target - from) * easeOutCubic(amount));
        window.dispatchEvent(new Event("scroll"));
        if (amount < 1) return;
        phase = "story";
        storyPlay.seeking = false;
        storyPlay.active = true;
        storyPlay.progress = 0;
        storyStart = now;
        window.dispatchEvent(new Event("story-play"));
        return;
      }
      storyPlay.progress = storyProgress(now - storyStart);
      window.dispatchEvent(new Event("story-play"));
      if (now - storyStart < STORY_MS) return;
      finishStory();
    }, 32);
  };

  useEffect(() => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    // First cube sits in the sticky screen after the hero, so it is centered after one viewport of scroll.
    const centerProgress = maxScroll > 0 ? window.innerHeight / maxScroll : 1;
    const linear = Math.min(Math.max(scrollProgress / centerProgress, 0), 1);
    const eased = linear * linear * (3 - 2 * linear);
    const r = mixChannel(DARK_RED.r, RED.r, eased);
    const g = mixChannel(DARK_RED.g, RED.g, eased);
    const b = mixChannel(DARK_RED.b, RED.b, eased);
    const numbering = document.getElementById("numbering");
    let cyan = 0;
    if (numbering) {
      const top = numbering.getBoundingClientRect().top;
      const start = window.innerHeight * 0.95;
      const end = window.innerHeight * 0.4;
      const span = start - end;
      const linearCyan = span > 0 ? Math.min(1, Math.max(0, (start - top) / span)) : 0;
      cyan = linearCyan * linearCyan * (3 - 2 * linearCyan);
    }
    const dock = document.getElementById("tablet-return");
    let night = 0;
    if (dock) {
      const top = dock.getBoundingClientRect().top;
      const start = window.innerHeight * 0.95;
      const end = window.innerHeight * 0.35;
      const span = start - end;
      const linearNight = span > 0 ? Math.min(1, Math.max(0, (start - top) / span)) : 0;
      night = linearNight * linearNight * (3 - 2 * linearNight);
    }
    const fieldR = mixChannel(r, FIELD_CYAN.r, cyan);
    const fieldG = mixChannel(g, FIELD_CYAN.g, cyan);
    const fieldB = mixChannel(b, FIELD_CYAN.b, cyan);
    const pageR = mixChannel(fieldR, DARK_RED.r, night);
    const pageG = mixChannel(fieldG, DARK_RED.g, night);
    const pageB = mixChannel(fieldB, DARK_RED.b, night);

    setBackgroundColor(`rgb(${pageR}, ${pageG}, ${pageB})`);
  }, [scrollProgress]);

  return (
    <div
      className="flex flex-col"
      style={{ backgroundColor }}
    >
      <StructureNav />
      {/* First section with instruction */}
      <div className="relative z-20 flex h-screen flex-col items-center justify-center overflow-hidden text-light-red">
        <h1 className="text-5xl text-blue text-center mb-8 font-light tracking-wide gothic-text">
          Ten
          <br /> Commandments
        </h1>
        <HebrewHero />

        <button
          type="button"
          aria-label="Play the story"
          onClick={handlePlay}
          className="animate-bounce text-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </svg>
        </button>
      </div>

      <ScrollAnimation />

    </div>
  );
};

export default Index;
