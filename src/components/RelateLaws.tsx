import { useEffect, useRef } from "react";
import { CountDigit, CountRun } from "@/components/CountRun";

const RelateLaws = () => {
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = articleRef.current;
    if (!root) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const clip = () => {
      const rail = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--diagram-rail-y"));
      if (!Number.isFinite(rail)) return;
      const top = root.getBoundingClientRect().top;
      const edge = -top;
      const cut = rail - top;
      const fade = media.matches ? 0 : window.innerHeight * 0.1;
      const showFrom = Math.min(edge, cut);
      const showSolid = Math.min(Math.max(showFrom, edge + fade), cut);
      const hideFrom = Math.min(Math.max(showSolid, cut - fade), cut);
      const mask =
        cut <= 0
          ? "linear-gradient(transparent, transparent)"
          : `linear-gradient(to bottom, transparent ${showFrom.toFixed(1)}px, #000 ${showSolid.toFixed(1)}px, #000 ${hideFrom.toFixed(1)}px, transparent ${cut.toFixed(1)}px)`;
      root.style.maskImage = mask;
      root.style.webkitMaskImage = mask;
    };

    clip();
    window.addEventListener("scroll", clip, { passive: true });
    window.addEventListener("resize", clip);
    window.addEventListener("diagram-rail", clip);
    media.addEventListener("change", clip);
    return () => {
      media.removeEventListener("change", clip);
      window.removeEventListener("scroll", clip);
      window.removeEventListener("resize", clip);
      window.removeEventListener("diagram-rail", clip);
    };
  }, []);

  return (
  <article
    id="relate-laws"
    ref={articleRef}
    className="@container mx-auto w-full max-w-[34rem] px-6 pb-[50vh] text-[#00E5FF] [font-family:'Frank_Ruhl_Libre',serif]"
  >
    <h2 className="gothic-text mb-6 text-5xl leading-none">How the tablets relate to the other laws</h2>
    <div className="space-y-4 text-lg leading-6">
      <p className="text-justify">
        The two greatest commandments are: Love God (Deuteronomy 6:5) and Love your neighbor (Leviticus 19:18).
        Yeshua did not, himself, fabricate these commandments in Matthew 22:36-39. He was simply revealing something
        that was already written.
      </p>
      <p className="text-justify">
        Each of these two great commandments are directly supported by the Ten Commandments. And each of the Ten
        Commandments are supported by the 613 commandments, statutes, and judgments.
      </p>
      <p className="text-justify">Every law works within this structure. For example, one of the 613 laws states:</p>
      <blockquote className="gothic-text text-justify text-white">
        <p>
          And when ye reap the harvest of your land, thou shalt not make clean riddance of the corners of thy field
          when thou reapest, neither shalt thou gather any gleaning of thy harvest: thou shalt leave them unto the
          poor, and to the stranger: I am the Lord your God.
        </p>
        <p className="mt-4">– Leviticus 23:22</p>
      </blockquote>
      <p className="text-justify">
        If the corners of one’s field are for the poor, then refraining from harvesting those corners is abiding by
        the commandment, <span className="italic">thou shalt not steal</span>. And by not stealing, one is showing love
        to their neighbor which aligns with the second greatest commandment.
      </p>
      <div className="pt-4">
        <div className="h-[2px] w-full bg-red" />
        <p className="gothic-text mt-3 text-2xl leading-tight text-red">All the laws boil down to love</p>
      </div>
      <p className="text-justify">
        Obeying the laws of God shows both a love for God and a love for one’s brother. Obedience to the commandments
        is the evidence of our love toward God.
      </p>
      <blockquote className="gothic-text text-justify text-white">
        <p>For this is the love of God, that we keep his commandments: and his commandments are not grievous.</p>
        <p className="mt-4">– 1 John 5:3</p>
      </blockquote>
      <p className="text-justify">
        Without obedience to the commandments, we are without love and rely on a perceived morality based on our own
        understanding. Love is action, not an emotion. Yeshua commands a love toward enemies. So despite one’s feelings
        toward their enemies, the outward actions of love should be obvious. The law provides clarity to the physical
        actions required when loving one another.
      </p>
      <blockquote className="gothic-text text-justify text-white">
        <p>
          Have we not all one father? hath not one God created us? why do we deal treacherously every man against his
          brother, by profaning the covenant of our fathers?
        </p>
        <p className="mt-4">– Malachi 2:10</p>
      </blockquote>
      <p className="text-justify">
        While all the laws can be summed up into the two great commandments, each law details the actions that exhibit
        love toward God and neighbor.
      </p>
      <div className="space-y-4">
        <div className="pt-4">
          <div className="h-[2px] w-full bg-red" />
          <p className="gothic-text mt-3 text-2xl leading-tight text-red">First greatest commandment</p>
          <p className="gothic-text mt-3 text-6xl leading-none text-white">Deuteronomy</p>
          <CountRun
            values={[6, 5]}
            gate="rail"
            label="6:5"
            className="gothic-text mt-1 whitespace-nowrap text-[clamp(2.75rem,14cqi,5.25rem)] leading-[0.85] text-white"
          >
            {(n) => (
              <>
                <CountDigit value={n[0]} final={6} />:<CountDigit value={n[1]} final={5} />
              </>
            )}
          </CountRun>
        </div>
        <div className="pt-4">
          <div className="h-[2px] w-full bg-red" />
          <p className="gothic-text mt-3 text-2xl leading-tight text-red">Second greatest commandment</p>
          <p className="gothic-text mt-3 text-6xl leading-none text-white">Leviticus</p>
          <CountRun
            values={[19, 18]}
            gate="rail"
            label="19:18"
            className="gothic-text mt-1 whitespace-nowrap text-[clamp(2.75rem,14cqi,5.25rem)] leading-[0.85] text-white"
          >
            {(n) => (
              <>
                <CountDigit value={n[0]} final={19} />:<CountDigit value={n[1]} final={18} />
              </>
            )}
          </CountRun>
        </div>
        <div className="pt-4">
          <div className="h-[2px] w-full bg-red" />
          <p className="gothic-text mt-3 text-2xl leading-tight text-red">Spoken audibly to</p>
          <CountRun
            values={[3000000]}
            gate="rail"
            label="3,000,000+"
            className="gothic-text mt-2 whitespace-nowrap text-[clamp(2.75rem,14cqi,5.25rem)] leading-[0.85] text-white"
          >
            {(n) => (
              <>
                <CountDigit value={n[0]} final={3000000} />+
              </>
            )}
          </CountRun>
          <p className="mt-4 text-justify text-lg leading-6 text-red [font-family:'Frank_Ruhl_Libre',serif]">
            The occurrence at Mt. Sinai is unique. No other religion claims that millions of people all heard God’s
            voice simultaneously. 3 million people all heard God speak the Ten Commandments aloud (Exodus 20;
            Deuteronomy 5:1-4).
          </p>
        </div>
      </div>
    </div>
  </article>
  );
};

export default RelateLaws;
