import { useEffect, useRef, useState } from "react";
import { readHorizontal } from "@/lib/tablet-return";

const TITLE = "How the tablets relate horizontally";
const STONE_TOPS = [
  "--tablet-left-top-y",
  "--tablet-left-top-a-y",
  "--tablet-left-top-b-y",
  "--tablet-right-top-y",
  "--tablet-right-top-a-y",
  "--tablet-right-top-b-y",
];
const GAP = 28;

type Frame = { opacity: number; top: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const stoneTop = () => {
  const style = getComputedStyle(document.documentElement);
  const tops = STONE_TOPS.map((name) => parseFloat(style.getPropertyValue(name))).filter(Number.isFinite);
  if (tops.length === 0) return null;
  return Math.min(...tops);
};

const HorizontalTitle = () => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const frameRef = useRef<Frame | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      const node = document.getElementById("commandments-horizontal");
      const anchor = stoneTop();
      if (!node || anchor === null) {
        if (frameRef.current) {
          frameRef.current = null;
          setFrame(null);
        }
        return;
      }
      const viewport = window.innerHeight;
      const bottom = node.getBoundingClientRect().bottom;
      const { pair } = readHorizontal(media.matches);
      const leave = clamp01((viewport * 0.92 - bottom) / (viewport * 0.4));
      const opacity = pair * (1 - leave);
      if (opacity < 0.01) {
        if (frameRef.current) {
          frameRef.current = null;
          setFrame(null);
        }
        return;
      }
      const height = titleRef.current?.offsetHeight ?? 96;
      const top = Math.max(20, anchor - height - GAP);
      const next = { opacity, top };
      const prev = frameRef.current;
      if (prev && Math.abs(prev.opacity - opacity) < 0.02 && Math.abs(prev.top - top) < 1) return;
      frameRef.current = next;
      setFrame(next);
    };

    update();
    raf = window.requestAnimationFrame(function loop() {
      update();
      raf = window.requestAnimationFrame(loop);
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    media.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      media.removeEventListener("change", update);
    };
  }, []);

  if (!frame) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 z-[5] flex justify-center" style={{ top: frame.top, opacity: frame.opacity }}>
      <h2 ref={titleRef} className="gothic-text w-full max-w-[34rem] px-6 text-5xl leading-none text-[#00E5FF]">
        {TITLE}
      </h2>
    </div>
  );
};

export default HorizontalTitle;
