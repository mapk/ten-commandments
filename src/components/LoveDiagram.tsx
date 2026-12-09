import { useEffect, useRef, useState } from "react";
import { readTabletReturn } from "@/lib/tablet-return";

const CYAN = "#00E5FF";
const TOP_GAP = 46;
const TOP_SHAFT = 84;
const ARROW_CLEAR = 18;
const ARROW_STROKE = 2.5;

const edgeY = (a: Point, b: Point, x: number) => {
  const dx = b.x - a.x;
  if (Math.abs(dx) < 1) return (a.y + b.y) / 2;
  return a.y + ((b.y - a.y) * (x - a.x)) / dx;
};

const span = (value: number, start: number, end: number) => {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

type Point = { x: number; y: number };

type Span = { minX: number; maxX: number; maxY: number };

type Frame = {
  diagram: number;
  spread: number;
  depart: number;
  width: number;
  height: number;
  leftTop: Point;
  leftTopA: Point;
  leftTopB: Point;
  leftBot: Point;
  rightTop: Point;
  rightTopA: Point;
  rightTopB: Point;
  rightBot: Point;
  leftSpan: Span;
  rightSpan: Span;
  stroke: number;
};

type LowerLock = {
  x: number;
  y: number;
  w: number;
  h: number;
  railY: number;
};

const readPoint = (name: string) => {
  const style = getComputedStyle(document.documentElement);
  const x = parseFloat(style.getPropertyValue(`--${name}-x`));
  const y = parseFloat(style.getPropertyValue(`--${name}-y`));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
};

const readSpan = (name: string) => {
  const style = getComputedStyle(document.documentElement);
  const minX = parseFloat(style.getPropertyValue(`--${name}-min-x`));
  const maxX = parseFloat(style.getPropertyValue(`--${name}-max-x`));
  const maxY = parseFloat(style.getPropertyValue(`--${name}-max-y`));
  if (![minX, maxX, maxY].every(Number.isFinite) || maxX - minX < 8) return null;
  return { minX, maxX, maxY };
};

const LoveDiagram = () => {
  const [frame, setFrame] = useState<Frame | null>(null);
  const frameRef = useRef<Frame | null>(null);
  const lowerLock = useRef<LowerLock | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      const { diagram, spread, depart } = readTabletReturn(media.matches);
      const leftTop = readPoint("tablet-left-top");
      const leftTopA = readPoint("tablet-left-top-a");
      const leftTopB = readPoint("tablet-left-top-b");
      const leftBot = readPoint("tablet-left-bottom");
      const rightTop = readPoint("tablet-right-top");
      const rightTopA = readPoint("tablet-right-top-a");
      const rightTopB = readPoint("tablet-right-top-b");
      const rightBot = readPoint("tablet-right-bottom");
      const leftSpan = readSpan("tablet-left");
      const rightSpan = readSpan("tablet-right");
      const stroke = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tablet-stroke"));
      const ready =
        diagram > 0.001 &&
        leftTop &&
        leftTopA &&
        leftTopB &&
        leftBot &&
        rightTop &&
        rightTopA &&
        rightTopB &&
        rightBot &&
        leftSpan &&
        rightSpan;
      if (!ready || !leftTop || !leftTopA || !leftTopB || !leftBot || !rightTop || !rightTopA || !rightTopB || !rightBot || !leftSpan || !rightSpan) {
        if (frameRef.current) {
          frameRef.current = null;
          setFrame(null);
        }
        return;
      }
      const next: Frame = {
        diagram,
        spread,
        depart,
        width: window.innerWidth,
        height: window.innerHeight,
        leftTop,
        leftTopA,
        leftTopB,
        leftBot,
        rightTop,
        rightTopA,
        rightTopB,
        rightBot,
        leftSpan,
        rightSpan,
        stroke: Number.isFinite(stroke) ? stroke : 3,
      };
      const prev = frameRef.current;
      const same =
        prev &&
        Math.abs(prev.diagram - next.diagram) < 0.002 &&
        Math.abs(prev.spread - next.spread) < 0.002 &&
        Math.abs(prev.depart - next.depart) < 0.002 &&
        Math.abs(prev.leftTop.x - next.leftTop.x) < 0.6 &&
        Math.abs(prev.leftTop.y - next.leftTop.y) < 0.6 &&
        Math.abs(prev.rightBot.x - next.rightBot.x) < 0.6 &&
        Math.abs(prev.rightBot.y - next.rightBot.y) < 0.6 &&
        Math.abs(prev.leftSpan.minX - next.leftSpan.minX) < 0.6 &&
        Math.abs(prev.rightSpan.maxX - next.rightSpan.maxX) < 0.6 &&
        prev.width === next.width &&
        prev.height === next.height;
      if (same) return;
      frameRef.current = next;
      setFrame(next);
    };

    const loop = () => {
      update();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  if (!frame) return null;

  const { diagram, spread, depart, width, height, leftTopA, leftTopB, leftBot, rightTopA, rightTopB, rightBot, leftSpan, rightSpan, stroke } = frame;
  const diagramFade = 1 - span(depart, 0, 0.36);
  const boxH = Math.min(72, Math.max(48, height * 0.09));
  const margin = Math.max(12, height * 0.02);
  const leftCenter = (leftSpan.minX + leftSpan.maxX) / 2;
  const rightCenter = (rightSpan.minX + rightSpan.maxX) / 2;
  const lift = stroke / 2;
  const leftBorder = edgeY(leftTopA, leftTopB, leftCenter) - lift;
  const rightBorder = edgeY(rightTopA, rightTopB, rightCenter) - lift;
  const topY = Math.min(leftBorder, rightBorder);
  const boxY = Math.max(margin, topY - TOP_GAP - TOP_SHAFT - boxH);
  const leftBox = { x: leftSpan.minX, y: boxY, w: leftSpan.maxX - leftSpan.minX, h: boxH };
  const rightBox = { x: rightSpan.minX, y: boxY, w: rightSpan.maxX - rightSpan.minX, h: boxH };
  const riseTip = (box: { y: number; h: number }, fromY: number) => Math.min(box.y + box.h + ARROW_CLEAR, fromY - 12);
  const upperH = Math.max(leftBorder - riseTip(leftBox, leftBorder), rightBorder - riseTip(rightBox, rightBorder), 48);
  const leftFloor = Math.max(leftBot.y, leftSpan.maxY) + ARROW_CLEAR;
  const rightFloor = Math.max(rightBot.y, rightSpan.maxY) + ARROW_CLEAR;

  const floor = Math.max(leftFloor, rightFloor);
  const leg = Math.max(40, upperH * 0.5);
  const lowerW = rightSpan.maxX - leftSpan.minX;
  let lowerH = Math.min(148, Math.max(88, height * 0.17));
  let lowerY = floor + leg * 2 + 1.125;
  const maxY = height - margin - lowerH;
  if (lowerY > maxY) {
    lowerY = maxY;
    lowerH = Math.min(lowerH, height - margin - lowerY);
  }
  const liveLowerX = leftSpan.minX;
  const liveRailY = (lowerY - 1.125 + floor) / 2;
  if (spread <= 0.03) {
    lowerLock.current = { x: liveLowerX, y: lowerY, w: lowerW, h: lowerH, railY: liveRailY };
  }
  const held = spread > 0.03 && lowerLock.current ? lowerLock.current : null;
  const lowerX = held ? held.x : liveLowerX;
  const placedLowerY = held ? held.y : lowerY;
  const placedLowerW = held ? held.w : lowerW;
  const placedLowerH = held ? held.h : lowerH;
  const railY = held ? held.railY : liveRailY;
  document.documentElement.style.setProperty("--diagram-rail-y", railY.toFixed(1));
  window.dispatchEvent(new Event("diagram-rail"));
  const meetX = lowerX + placedLowerW / 2;

  const lower = span(diagram, 0, 0.14);
  const lowerLabel = span(diagram, 0.06, 0.18);
  const lines = span(diagram, 0.12, 0.32);
  const stem = span(diagram, 0.3, 0.46);
  const leftArm = span(diagram, 0.42, 0.58);
  const rightArm = span(diagram, 0.46, 0.62);
  const leftUp = span(diagram, 0.6, 0.78);
  const rightUp = span(diagram, 0.64, 0.82);
  const boxes = span(diagram, 0.76, 0.92);
  const labels = span(diagram, 0.86, 1);

  const upPath = (centerX: number, fromY: number, tipY: number) => {
    const end = shorten(centerX, fromY, centerX, tipY, 4);
    return `M ${centerX} ${fromY} L ${end.x} ${end.y}`;
  };
  const armPath = (centerX: number, tipY: number) => {
    const end = shorten(centerX, railY, centerX, tipY, 4);
    return `M ${meetX} ${railY} L ${centerX} ${railY} L ${end.x} ${end.y}`;
  };

  const innerLeft = lowerX + 22;
  const innerRight = lowerX + placedLowerW - 22;
  const innerW = innerRight - innerLeft;
  const titleSize = Math.min(26, Math.max(16, placedLowerW / 32));
  const rowTop = placedLowerY + titleSize + 18;
  const rowRoom = Math.max(36, placedLowerY + placedLowerH - 14 - rowTop);
  const rowCount = Math.max(4, Math.min(7, Math.floor(rowRoom / 14)));
  const rowGap = rowRoom / rowCount;
  const dash = 16;
  const dashGap = 9;
  const colCount = Math.max(10, Math.floor(innerW / (dash + dashGap)));

  return (
    <div className="pointer-events-none fixed inset-0 z-[3]" style={{ opacity: diagramFade }} aria-hidden="true">
      <svg className="h-full w-full" viewBox={`0 0 ${width} ${height}`}>
        <Box
          x={lowerX}
          y={placedLowerY}
          w={placedLowerW}
          h={placedLowerH}
          amount={lower}
          fill="#261616"
          label="613 Commandments, Statutes, Judgments"
          labelAmount={lowerLabel}
          labelSize={titleSize}
          labelY={placedLowerY + titleSize * 0.85 + 8}
        />
        <defs>
          {Array.from({ length: rowCount }, (_, row) => {
            const rowAmount = span(lines, row / rowCount, (row + 0.85) / rowCount);
            const y = rowTop + row * rowGap + rowGap * 0.45;
            return (
              <clipPath key={row} id={`diagram-row-${row}`}>
                <rect x={innerLeft} y={y - 4} width={Math.max(0, innerW * rowAmount)} height={8} />
              </clipPath>
            );
          })}
        </defs>
        <g>
          {Array.from({ length: rowCount }, (_, row) => {
            const y = rowTop + row * rowGap + rowGap * 0.45;
            return (
              <g key={row} clipPath={`url(#diagram-row-${row})`}>
                {Array.from({ length: colCount }, (_, col) => {
                  const x = innerLeft + col * (innerW / colCount);
                  const w = Math.min(dash, innerW / colCount - dashGap);
                  return <line key={col} x1={x} x2={x + w} y1={y} y2={y} stroke={CYAN} strokeWidth={2} />;
                })}
              </g>
            );
          })}
        </g>
        <Draw path={`M ${meetX} ${placedLowerY - 1.125} L ${meetX} ${railY}`} amount={stem} />
        <Draw path={armPath(leftCenter, leftFloor)} amount={leftArm} />
        <Draw path={armPath(rightCenter, rightFloor)} amount={rightArm} />
        <ArrowHead x1={leftCenter} y1={railY} x2={leftCenter} y2={leftFloor} amount={leftArm} />
        <ArrowHead x1={rightCenter} y1={railY} x2={rightCenter} y2={rightFloor} amount={rightArm} />
        <Draw path={upPath(leftCenter, leftBorder, riseTip(leftBox, leftBorder))} amount={leftUp} />
        <Draw path={upPath(rightCenter, rightBorder, riseTip(rightBox, rightBorder))} amount={rightUp} />
        <ArrowHead x1={leftCenter} y1={leftBorder} x2={leftCenter} y2={riseTip(leftBox, leftBorder)} amount={leftUp} />
        <ArrowHead x1={rightCenter} y1={rightBorder} x2={rightCenter} y2={riseTip(rightBox, rightBorder)} amount={rightUp} />
        <Box x={leftBox.x} y={leftBox.y} w={leftBox.w} h={leftBox.h} amount={boxes} label="Love God" labelAmount={labels} />
        <Box
          x={rightBox.x}
          y={rightBox.y}
          w={rightBox.w}
          h={rightBox.h}
          amount={boxes}
          label="Love Neighbor"
          labelAmount={labels}
        />
      </svg>
    </div>
  );
};

const Box = ({
  x,
  y,
  w,
  h,
  amount,
  label,
  labelAmount,
  labelSize,
  labelY,
  fill = "none",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  amount: number;
  label: string;
  labelAmount: number;
  labelSize?: number;
  labelY?: number;
  fill?: string;
}) => (
  <g>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={fill}
      fillOpacity={fill === "none" ? 0 : amount}
      stroke={CYAN}
      strokeWidth={2.25}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - amount}
    />
    <text
      x={x + w / 2}
      y={labelY ?? y + h / 2}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={CYAN}
      opacity={labelAmount}
      fontFamily="Grenze Gotisch, cursive"
      fontSize={labelSize ?? Math.min(26, Math.max(15, (w - 18) / 5.2))}
    >
      {label}
    </text>
  </g>
);

const shorten = (x1: number, y1: number, x2: number, y2: number, gap: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const travel = Math.max(0, len - gap) / len;
  return { x: x1 + dx * travel, y: y1 + dy * travel };
};

const Draw = ({ path, amount }: { path: string; amount: number }) => (
  <path
    d={path}
    fill="none"
    stroke={CYAN}
    strokeWidth={ARROW_STROKE}
    strokeLinecap="butt"
    strokeLinejoin="miter"
    pathLength={1}
    strokeDasharray={1}
    strokeDashoffset={1 - amount}
  />
);

const ArrowHead = ({ x1, y1, x2, y2, amount }: { x1: number; y1: number; x2: number; y2: number; amount: number }) => {
  const show = span(amount, 0.86, 1);
  if (show <= 0.01) return null;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
  return (
    <polygon
      points="-6.5,-5 0,0 6.5,-5"
      fill={CYAN}
      stroke="none"
      opacity={show}
      transform={`translate(${x2} ${y2}) rotate(${angle})`}
    />
  );
};

export default LoveDiagram;
