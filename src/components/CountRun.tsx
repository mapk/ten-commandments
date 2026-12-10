import { useEffect, useRef, useState, type ReactNode } from "react";

const DURATION = 1100;

const easeOut = (value: number) => 1 - (1 - value) ** 3;

const readLine = (gate: "rail" | "screen") => {
  if (gate === "screen") return window.innerHeight * 0.9;
  const rail = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--diagram-rail-y"));
  return Number.isFinite(rail) ? rail : null;
};

type CountRunProps = {
  values: number[];
  gate: "rail" | "screen";
  label: string;
  className?: string;
  dimensions?: boolean;
  children: (values: number[]) => ReactNode;
};

export const CountDigit = ({ value, final, className }: { value: number; final: number; className?: string }) => (
  <span className={className ? `inline-grid w-max justify-items-end ${className}` : "inline-grid w-max justify-items-end"}>
    <span className="invisible col-start-1 row-start-1" aria-hidden="true">
      {final.toLocaleString("en-US")}
    </span>
    <span className="col-start-1 row-start-1">{value.toLocaleString("en-US")}</span>
  </span>
);

export const CountRun = ({ values, gate, label, className, dimensions, children }: CountRunProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const key = values.join(",");
  const [current, setCurrent] = useState<number[]>(() => values.map(() => 0));

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const targets = key.split(",").map(Number);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let done = false;

    const stop = () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      window.removeEventListener("diagram-rail", check);
    };

    const finish = () => {
      if (done) return;
      done = true;
      stop();
      setCurrent(targets);
    };

    const start = () => {
      if (done) return;
      done = true;
      stop();
      const began = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - began) / DURATION);
        const eased = easeOut(progress);
        setCurrent(targets.map((target) => Math.round(target * eased)));
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        setCurrent(targets);
      };
      frame = requestAnimationFrame(tick);
    };

    const check = () => {
      if (done) return;
      const rect = node.getBoundingClientRect();
      if (rect.bottom <= 0) {
        finish();
        return;
      }
      const line = readLine(gate);
      if (line === null) return;
      if (rect.top < line && rect.bottom > 0) start();
    };

    if (reduced) {
      finish();
      return;
    }

    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    window.addEventListener("diagram-rail", check);

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      stop();
    };
  }, [gate, key]);

  return (
    <div ref={ref} className={className} role="group" aria-label={label} data-dimensions={dimensions ? "" : undefined}>
      {children(current)}
    </div>
  );
};
