import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { NoToneMapping, SRGBColorSpace } from "three";
import { TabletFold } from "@/components/TabletFold";
import PhysicalTablets from "@/components/PhysicalTablets";
import Numbering from "@/components/Numbering";
import LoveDiagram from "@/components/LoveDiagram";
import RelateLaws from "@/components/RelateLaws";
import { storyPlay } from "@/lib/story-play";
import CommandmentLinks from "@/components/CommandmentLinks";
import HorizontalTitle from "@/components/HorizontalTitle";
import HorizontalEssay from "@/components/HorizontalEssay";
import { HORIZONTAL_HEIGHT, RELATE_TOP, TABLET_RETURN_HEIGHT, readHorizontal, readTabletReturn } from "@/lib/tablet-return";

const ScrollAnimation = () => {
  const progressRef = useRef(0);
  const apartRef = useRef(0);
  const gatherRef = useRef(0);
  const reentryRef = useRef(0);
  const spreadRef = useRef(0);
  const pairRef = useRef(0);
  const dimensionsRef = useRef(0);
  const reduceMotionRef = useRef(0);
  const hintRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [hintOpacity, setHintOpacity] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      reduceMotionRef.current = media.matches ? 1 : 0;
    };
    syncMotion();
    media.addEventListener("change", syncMotion);

    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const start = track.getBoundingClientRect().top + window.scrollY;
      const after = window.scrollY - start;
      progressRef.current = storyPlay.active ? storyPlay.progress : storyPlay.done ? 1 : 0;
      const apartDistance = window.innerHeight * 0.7;
      apartRef.current = storyPlay.done && apartDistance > 0 ? Math.min(1, Math.max(0, after / apartDistance)) : 0;
      const dimensions = document.querySelector("[data-dimensions]");
      dimensionsRef.current =
        dimensions && dimensions.getBoundingClientRect().top < window.innerHeight * 0.62 ? 1 : 0;
      const column = document.getElementById("physical-column");
      const blocks = column?.querySelectorAll("[data-reveal]");
      const lastBlock = blocks && blocks.length > 0 ? blocks[blocks.length - 1] : null;
      if (lastBlock) {
        const startLine = window.innerHeight * 0.82;
        const travel = window.innerHeight * 1.55;
        gatherRef.current = Math.min(1, Math.max(0, (startLine - lastBlock.getBoundingClientRect().bottom) / travel));
      } else {
        gatherRef.current = 0;
      }
      const tabletReturn = readTabletReturn(reduceMotionRef.current > 0.5);
      reentryRef.current = tabletReturn.reentry;
      spreadRef.current = tabletReturn.spread;
      pairRef.current = readHorizontal(reduceMotionRef.current > 0.5).pair;

      const fadeDistance = apartDistance * 0.22;
      const atLetters = storyPlay.done && after >= -1 && after <= 2;
      const hint = atLetters && fadeDistance > 0 ? Math.min(1, Math.max(0, 1 - Math.max(0, after) / fadeDistance)) : 0;
      const nextHint = Math.round(hint * 100) / 100;
      if (nextHint !== hintRef.current) {
        hintRef.current = nextHint;
        setHintOpacity(nextHint);
      }
    };

    update();
    const kickCanvasSize = () => window.dispatchEvent(new Event("resize"));
    kickCanvasSize();
    const kickId = window.setTimeout(kickCanvasSize, 80);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("story-play", update);

    return () => {
      media.removeEventListener("change", syncMotion);
      window.clearTimeout(kickId);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("story-play", update);
    };
  }, []);

  return (
    <div ref={trackRef} id="tablet-track" className="relative">
      <div className="pointer-events-none sticky top-0 z-[1] h-screen">
        <Canvas
          className="h-full w-full"
          style={{ pointerEvents: "none" }}
          dpr={[1, 1.5]}
          camera={{ position: [0, 1.16, 5.48], fov: 72 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = NoToneMapping;
            gl.outputColorSpace = SRGBColorSpace;
          }}
        >
          <TabletFold
            progressRef={progressRef}
            apartRef={apartRef}
            gatherRef={gatherRef}
            reentryRef={reentryRef}
            spreadRef={spreadRef}
            pairRef={pairRef}
            dimensionsRef={dimensionsRef}
            reduceMotionRef={reduceMotionRef}
          />
        </Canvas>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-[22%] z-20 flex justify-center text-[#1A100E]"
        style={{ opacity: hintOpacity }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="28"
          height="44"
          viewBox="0 0 28 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="24" height="40" rx="12" />
          <path d="M14 3.5v5" />
          <g className="animate-scroll-wheel motion-reduce:animate-none">
            <rect x="11.5" y="11" width="5" height="8" rx="2.5" fill="currentColor" stroke="none" />
          </g>
        </svg>
      </div>
      <PhysicalTablets />
      <div className="h-[80vh]" aria-hidden="true" />
      <Numbering />
      <div id="tablet-return" className="relative" style={{ height: TABLET_RETURN_HEIGHT }}>
        <div className="absolute inset-x-0 z-[2] flex justify-center" style={{ top: RELATE_TOP }}>
          <RelateLaws />
        </div>
      </div>
      <LoveDiagram />
      <CommandmentLinks />
      <HorizontalTitle />
      <HorizontalEssay />
      <section id="commandments-horizontal" style={{ height: HORIZONTAL_HEIGHT }} aria-label="Horizontal relationship" />
      <section id="commandments-vertical" className="h-screen" aria-label="Vertical relationship" />
    </div>
  );
};

export default ScrollAnimation;
