import { useEffect, useRef, useState } from "react";
import { readHorizontal } from "@/lib/tablet-return";

const RED = "#FD5466";
const PAIRS = 5;
const CLEARANCE = 14;
const HEAD = 13;
const HEAD_HALF = 5.5;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

const quad = (t: number, a: number, b: number, c: number) => {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
};

type Box = { minX: number; maxX: number; minY: number; maxY: number };

type Arrow = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  amount: number;
};

type Frame = { width: number; height: number; arrows: Arrow[] };

const readBox = (step: number): Box | null => {
  const style = getComputedStyle(document.documentElement);
  if (style.getPropertyValue(`--verse-${step}-on`).trim() !== "1") return null;
  const minX = parseFloat(style.getPropertyValue(`--verse-${step}-min-x`));
  const maxX = parseFloat(style.getPropertyValue(`--verse-${step}-max-x`));
  const minY = parseFloat(style.getPropertyValue(`--verse-${step}-min-y`));
  const maxY = parseFloat(style.getPropertyValue(`--verse-${step}-max-y`));
  if (![minX, maxX, minY, maxY].every(Number.isFinite) || maxX - minX < 8) return null;
  return { minX, maxX, minY, maxY };
};

const arrowAmount = (link: number, index: number) => {
  const start = index / PAIRS;
  const end = (index + 0.78) / PAIRS;
  return smoothstep((link - start) / (end - start));
};

const CommandmentLinks = () => {
  const [frame, setFrame] = useState<Frame | null>(null);
  const frameRef = useRef<Frame | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      const { link } = readHorizontal(media.matches);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const arrows: Arrow[] = [];
      if (link > 0.001) {
        for (let index = 0; index < PAIRS; index += 1) {
          const amount = arrowAmount(link, index);
          if (amount <= 0.01) continue;
          const left = readBox(index);
          const right = readBox(index + PAIRS);
          if (!left || !right) continue;
          const x1 = left.maxX + CLEARANCE;
          const x2 = right.minX - CLEARANCE;
          if (x2 - x1 < 28) continue;
          const y1 = (left.minY + left.maxY) / 2;
          const y2 = (right.minY + right.maxY) / 2;
          const dy = y2 - y1;
          const sag = Math.abs(dy) < 16 ? 0 : Math.min(48, 12 + Math.abs(dy) * 0.4);
          arrows.push({
            x1,
            y1,
            x2,
            y2,
            cx: (x1 + x2) / 2,
            cy: (y1 + y2) / 2 + sag,
            amount,
          });
        }
      }
      const next = { width, height, arrows };
      const prev = frameRef.current;
      const same =
        prev &&
        prev.width === width &&
        prev.height === height &&
        prev.arrows.length === arrows.length &&
        prev.arrows.every(
          (arrow, index) =>
            Math.abs(arrow.amount - arrows[index].amount) < 0.01 &&
            Math.abs(arrow.x1 - arrows[index].x1) < 0.6 &&
            Math.abs(arrow.y1 - arrows[index].y1) < 0.6 &&
            Math.abs(arrow.x2 - arrows[index].x2) < 0.6 &&
            Math.abs(arrow.y2 - arrows[index].y2) < 0.6,
        );
      if (!same) {
        frameRef.current = next;
        setFrame(next);
      }
    };

    update();
    raf = window.requestAnimationFrame(function loop() {
      update();
      raf = window.requestAnimationFrame(loop);
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!frame || frame.arrows.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[4]" aria-hidden="true">
      <svg className="h-full w-full" viewBox={`0 0 ${frame.width} ${frame.height}`}>
        {frame.arrows.map((arrow, index) => (
          <LinkArrow key={index} arrow={arrow} />
        ))}
      </svg>
    </div>
  );
};

const pointAt = (arrow: Arrow, t: number) => ({
  x: quad(t, arrow.x1, arrow.cx, arrow.x2),
  y: quad(t, arrow.y1, arrow.cy, arrow.y2),
});

const tangentAt = (arrow: Arrow, t: number) => {
  const before = pointAt(arrow, Math.max(0, t - 0.04));
  const after = pointAt(arrow, Math.min(1, t + 0.04));
  return Math.atan2(after.y - before.y, after.x - before.x);
};

const travelT = (arrow: Arrow, origin: number, toward: number, pixels: number) => {
  const steps = 32;
  let prev = pointAt(arrow, origin);
  let traveled = 0;
  for (let step = 1; step <= steps; step += 1) {
    const t = origin + ((toward - origin) * step) / steps;
    const next = pointAt(arrow, t);
    const span = Math.hypot(next.x - prev.x, next.y - prev.y);
    if (traveled + span >= pixels) {
      const mix = span === 0 ? 1 : (pixels - traveled) / span;
      return origin + ((toward - origin) * (step - 1 + mix)) / steps;
    }
    traveled += span;
    prev = next;
  }
  return toward;
};

const LinkArrow = ({ arrow }: { arrow: Arrow }) => {
  const samples = 18;
  const end = Math.max(0.05, arrow.amount);
  const left = smoothstep(arrow.amount / 0.22);
  const right = smoothstep((arrow.amount - 0.8) / 0.2);
  const showLeft = left > 0.02;
  const showRight = right > 0.02;
  const inset = HEAD - 2;
  const start = showLeft ? travelT(arrow, 0, 1, inset) : 0;
  const stop = Math.min(end, showRight ? travelT(arrow, 1, 0, inset) : end);
  const points: string[] = [];
  if (stop - start > 0.002) {
    for (let step = 0; step <= samples; step += 1) {
      const point = pointAt(arrow, start + ((stop - start) * step) / samples);
      points.push(`${point.x.toFixed(1)} ${point.y.toFixed(1)}`);
    }
  }
  const leftAngle = ((tangentAt(arrow, 0) + Math.PI) * 180) / Math.PI;
  const rightAngle = (tangentAt(arrow, 1) * 180) / Math.PI;
  const head = `0,0 ${-HEAD},${-HEAD_HALF} ${-HEAD},${HEAD_HALF}`;

  return (
    <g>
      {points.length > 1 ? (
        <path d={`M ${points.join(" L ")}`} fill="none" stroke={RED} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="round" />
      ) : null}
      {showLeft ? (
        <polygon points={head} fill={RED} opacity={left} transform={`translate(${arrow.x1} ${arrow.y1}) rotate(${leftAngle})`} />
      ) : null}
      {showRight ? (
        <polygon points={head} fill={RED} opacity={right} transform={`translate(${arrow.x2} ${arrow.y2}) rotate(${rightAngle})`} />
      ) : null}
    </g>
  );
};

export default CommandmentLinks;
