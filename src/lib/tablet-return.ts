const TABLET_SCROLL = 2;
const DIAGRAM_SCROLL = 2.4;
const SPREAD_SCROLL = 1;
const RELATE_SCROLL = 3.4;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const smoothstep = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

const readSpread = (into: number, viewport: number) =>
  clamp01((into - viewport * (TABLET_SCROLL + DIAGRAM_SCROLL)) / (viewport * SPREAD_SCROLL));

const readDepart = (viewport: number) => {
  const article = document.getElementById("relate-laws");
  if (!article) return 0;
  const pad = parseFloat(getComputedStyle(article).paddingBottom) || 0;
  const bottom = article.getBoundingClientRect().bottom - pad;
  const start = viewport * 0.9;
  const end = viewport * 0.06;
  return clamp01((start - bottom) / (start - end));
};

export const readTabletReturn = (reduced: boolean) => {
  const dock = document.getElementById("tablet-return");
  if (!dock) return { reentry: 0, diagram: 0, spread: 0, depart: 0 };
  const into = -dock.getBoundingClientRect().top;
  const viewport = window.innerHeight;
  const depart = readDepart(viewport);
  const close = smoothstep((depart - 0.38) / 0.62);
  const spread = readSpread(into, viewport) * (1 - close);
  if (reduced) {
    const shown = dock.getBoundingClientRect().top < window.innerHeight * 0.85;
    return { reentry: shown ? 1 : 0, diagram: shown ? 1 : 0, spread, depart };
  }
  return {
    reentry: clamp01(into / (viewport * TABLET_SCROLL)),
    diagram: clamp01((into - viewport * TABLET_SCROLL) / (viewport * DIAGRAM_SCROLL)),
    spread,
    depart,
  };
};

const ARROW_SCROLL = 1;
const CARD_SCROLL = 1;
const CARD_COUNT = 5;
const HORIZONTAL_SCROLL = ARROW_SCROLL + CARD_COUNT * CARD_SCROLL;
const CARD_ENTER = 0.25;
const CARD_HOLD_END = 0.72;
const CARD_OFF = 120;

export type HorizontalCard = {
  index: number;
  shift: number;
  held: boolean;
  dim: number;
};

const emptyCard = (): HorizontalCard => ({ index: -1, shift: CARD_OFF, held: false, dim: 0 });

const readCard = (into: number, viewport: number): HorizontalCard => {
  const span = viewport * CARD_SCROLL;
  const index = Math.floor(into / span);
  if (index < 0 || index >= CARD_COUNT) return emptyCard();
  const local = (into - index * span) / span;
  if (local < CARD_ENTER) {
    const arrived = smoothstep(local / CARD_ENTER);
    return { index, shift: (1 - arrived) * CARD_OFF, held: false, dim: arrived };
  }
  if (local < CARD_HOLD_END) {
    return { index, shift: 0, held: true, dim: 1 };
  }
  const left = smoothstep((local - CARD_HOLD_END) / (1 - CARD_HOLD_END));
  return { index, shift: -left * CARD_OFF, held: false, dim: 1 - left };
};

export const readHorizontal = (reduced: boolean) => {
  const node = document.getElementById("commandments-horizontal");
  if (!node) return { pair: 0, link: 0, card: emptyCard() };
  const viewport = window.innerHeight;
  const into = -node.getBoundingClientRect().top;
  const arrowInto = clamp01(into / (viewport * ARROW_SCROLL));
  const card = readCard(into - viewport * ARROW_SCROLL, viewport);
  if (reduced) {
    const shown = node.getBoundingClientRect().top < viewport * 0.85;
    return { pair: shown ? 1 : 0, link: shown ? 1 : 0, card };
  }
  return {
    pair: smoothstep(clamp01(arrowInto / 0.3)),
    link: clamp01((arrowInto - 0.34) / 0.66),
    card,
  };
};

export const HORIZONTAL_HEIGHT = `${(1 + HORIZONTAL_SCROLL) * 100}vh`;
export const TABLET_RETURN_HEIGHT = `${(1 + TABLET_SCROLL + DIAGRAM_SCROLL + SPREAD_SCROLL + RELATE_SCROLL) * 100}vh`;
export const RELATE_TOP = `${(TABLET_SCROLL + DIAGRAM_SCROLL + SPREAD_SCROLL + 0.85) * 100}vh`;
export const LAWS_CHAPTER = TABLET_SCROLL + DIAGRAM_SCROLL * 0.4;
export const LAWS_JUMP = TABLET_SCROLL + DIAGRAM_SCROLL;
