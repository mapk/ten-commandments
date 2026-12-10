import { useEffect, useRef, useState, type ReactNode } from "react";
import { readHorizontal, type HorizontalCard } from "@/lib/tablet-return";

type Essay = {
  left: number;
  right: number;
  leftLine: string;
  rightLine: string;
  paragraphs: string[];
  principle: string;
};

const ESSAYS: Essay[] = [
  {
    left: 1,
    right: 6,
    leftLine: "I am the LORD thy God.",
    rightLine: "Thou shalt not murder.",
    paragraphs: [
      "Murder is wrong because man is created in the image of God (Genesis 9:6). We are commanded to recognize God and to agree that there are no other gods like Him. At that same time, we recognize our brother as created in the image of God, and there is no other human being like him.",
      "When people murder, they rid the world of a human being. However, people can not murder God, so they ignore Him. Murder and ignoring someone are two different ways of getting rid of someone.",
      "Murder is concrete. Ignoring is abstract.",
    ],
    principle: "Do not do away with others.",
  },
  {
    left: 2,
    right: 7,
    leftLine: "Thou shalt have no other gods before me.",
    rightLine: "Thou shalt not commit adultery.",
    paragraphs: [
      "Adultery is wrong. It is forbidden to interfere with the marriage of another man and woman. Idolatry is equally wrong. It is forbidden to create something that interferes in our relationship with God.",
      "Marriage is a horizontal relationship. Worship is a vertical relationship.",
    ],
    principle: "Do not betray relationships.",
  },
  {
    left: 3,
    right: 8,
    leftLine: "Thou shalt not take God’s name in vain.",
    rightLine: "Thou shalt not steal.",
    paragraphs: [
      "The word “take” from “do not take God’s name in vain” in Hebrew can mean “lift up” or “carry off.” It alludes to picking up and carrying away God’s name — as if God’s name was a thing.",
      "In a sense, kidnapping is stealing the body. The body is one of the most precious things. Ownership of the body is expressed by saying “My body.” It is our self-expression in the world. God does not have a body — He has a name. His name is His self-expression in the world.",
      "The body is a concrete self-expression. The name is an abstract self-expression. These are personas.",
    ],
    principle: "Do not violate another’s persona.",
  },
  {
    left: 4,
    right: 9,
    leftLine: "Remember the sabbath day.",
    rightLine: "Thou shalt not bear false witness.",
    paragraphs: [
      "Keeping the Sabbath is an act of testimony. It recognizes that God created everything in six days and on the seventh, He rested.",
      "There is testimony also given in court. These are remarks about another person — our horizontal relationships. While keeping the Sabbath is a testimony to the truth of His creation, giving testimony about our neighbor should also be true.",
      "If we do not keep the Sabbath, we are denying God’s truth as the Creator of the universe. If we bear false witness of our neighbor, we are denying the truth about our neighbor.",
    ],
    principle: "Safeguard the truth.",
  },
  {
    left: 5,
    right: 10,
    leftLine: "Honor thy father and mother.",
    rightLine: "Thou shalt not covet.",
    paragraphs: [
      "The commandment to not covet goes into a variety of details. Essentially what people want when they covet is to be that other person. If they have all of that person’s things, maybe somehow they might be that other person.",
      "The relationship to honoring one’s parents is uncanny. Our parents have given us everything; our life, our education, our things. But what if we felt like what they gave was not good enough? One might become resentful.",
      "Honoring our parents is respecting the life they gave us. It is being satisfied with what we have. It is understanding that we are a product of their making. Do not covet and desire someone else’s life because it is an affront to our parents and who we are.",
    ],
    principle: "Do not do away with self.",
  },
];

const suffix = (value: number) => {
  const teen = value % 100;
  if (teen >= 11 && teen <= 13) return "th";
  if (value % 10 === 1) return "st";
  if (value % 10 === 2) return "nd";
  if (value % 10 === 3) return "rd";
  return "th";
};

const Ordinal = ({ value }: { value: number }) => (
  <>
    {value}
    <sup className="text-[0.55em]">{suffix(value)}</sup>
  </>
);

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

const WORD_STEP = 22;

const wordStyle = (slot: number, writing: boolean, reduced: boolean) => {
  if (!writing) return { opacity: 0 };
  if (reduced) return { opacity: 1 };
  return {
    opacity: 0,
    animationDelay: `${slot * WORD_STEP}ms`,
    animationDuration: "380ms",
    animationFillMode: "both",
  };
};

const WordLine = ({
  text,
  order,
  writing,
  reduced,
  className,
  prefix,
}: {
  text: string;
  order: number;
  writing: boolean;
  reduced: boolean;
  className: string;
  prefix?: ReactNode;
}) => {
  const tokens = text.split(/(\s+)/);
  let cursor = order + (prefix ? 1 : 0);
  return (
    <p className={className}>
      {prefix ? (
        <span className={writing && !reduced ? "animate-fade-in" : undefined} style={wordStyle(order, writing, reduced)}>
          {prefix}
        </span>
      ) : null}
      {tokens.map((token, index) => {
        if (!token.trim()) return <span key={index}>{token}</span>;
        const slot = cursor;
        cursor += 1;
        return (
          <span key={index} className={writing && !reduced ? "animate-fade-in" : undefined} style={wordStyle(slot, writing, reduced)}>
            {token}
          </span>
        );
      })}
    </p>
  );
};

const HorizontalEssay = () => {
  const frameRef = useRef<HorizontalCard | null>(null);
  const writtenRef = useRef(-1);
  const [card, setCard] = useState<HorizontalCard | null>(null);
  const [written, setWritten] = useState(-1);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const update = () => {
      const next = readHorizontal(media.matches).card;
      const prev = frameRef.current;
      const cardChanged =
        !prev ||
        prev.index !== next.index ||
        Math.abs(prev.shift - next.shift) >= 0.4 ||
        Math.abs(prev.dim - next.dim) >= 0.02;
      if (cardChanged) {
        frameRef.current = next;
        setCard(next.index < 0 ? null : next);
      }
      setReduced(media.matches);
      const entering = next.index < 0 || next.shift > 1;
      if (entering) {
        if (writtenRef.current !== -1) {
          writtenRef.current = -1;
          setWritten(-1);
        }
        return;
      }
      if (next.held && writtenRef.current !== next.index) {
        writtenRef.current = next.index;
        setWritten(next.index);
      }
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

  const essay = card ? ESSAYS[card.index] : null;
  if (!card || !essay) return null;

  const lines = [
    { text: essay.leftLine, ordinal: essay.left, className: "gothic-text text-2xl leading-tight text-red" },
    { text: essay.rightLine, ordinal: essay.right, className: "gothic-text mt-1 text-2xl leading-tight text-red" },
    ...essay.paragraphs.map((text) => ({ text, ordinal: 0, className: "text-justify" })),
    { text: "PRINCIPLE:", ordinal: 0, className: "text-lg leading-6" },
    { text: essay.principle, ordinal: 0, className: "gothic-text mt-1 text-2xl leading-tight" },
  ];
  const writing = written === card.index;
  let offset = 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-[6]" aria-hidden={card.dim < 0.04}>
      <div className="absolute inset-0 bg-black" style={{ opacity: card.dim * 0.72 }} />
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <article
          className="w-full max-w-[34rem] bg-[#261616] px-6 py-8 text-[#00E5FF] [font-family:'Frank_Ruhl_Libre',serif]"
          style={{ transform: `translateY(${card.shift}vh)` }}
          aria-hidden="false"
        >
          <div className="space-y-4 text-lg leading-6">
            {lines.map((line) => {
              const start = offset;
              offset += wordCount(line.text) + (line.ordinal ? 1 : 0);
              return (
                <WordLine
                  key={`${line.text.slice(0, 24)}-${start}`}
                  text={line.text}
                  order={start}
                  writing={writing}
                  reduced={reduced}
                  className={line.className}
                  prefix={line.ordinal ? <><Ordinal value={line.ordinal} />{" - "}</> : undefined}
                />
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
};

export default HorizontalEssay;
