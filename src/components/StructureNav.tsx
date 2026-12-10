import { useEffect, useState } from "react";
import { storyPlay } from "@/lib/story-play";
import { LAWS_CHAPTER, LAWS_JUMP, readTabletReturn } from "@/lib/tablet-return";

type Chapter = "laws" | "horizontal" | "vertical";

const CHAPTERS: { id: Chapter; label: string }[] = [
  { id: "laws", label: "How the commandments tie in with the other laws" },
  { id: "horizontal", label: "Horizontal relationship" },
  { id: "vertical", label: "Vertical relationship" },
];

const releaseStory = () => {
  if (storyPlay.done) return;
  storyPlay.progress = 1;
  storyPlay.seeking = false;
  storyPlay.active = false;
  storyPlay.done = true;
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
  window.dispatchEvent(new Event("story-play"));
};

const scrollToStory = (top: number) => {
  const destination = Math.max(0, top);
  window.requestAnimationFrame(() => {
    window.scrollTo(0, destination);
    window.dispatchEvent(new Event("scroll"));
  });
};

const jumpTo = (id: Chapter) => {
  releaseStory();
  const viewport = window.innerHeight;
  if (id === "laws") {
    const dock = document.getElementById("tablet-return");
    if (!dock) return;
    scrollToStory(dock.getBoundingClientRect().top + window.scrollY + viewport * LAWS_JUMP);
    return;
  }
  const node = document.getElementById(id === "horizontal" ? "commandments-horizontal" : "commandments-vertical");
  if (!node) return;
  scrollToStory(node.getBoundingClientRect().top + window.scrollY);
};

const LawsIcon = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
    <path
      d="M6 0C6.55228 0 7 0.447715 7 1C7 1.55228 6.55228 2 6 2H4V4H6C6.55228 4 7 4.44772 7 5V9C7 9.55228 6.55228 10 6 10H4V12H12V10H10C9.44772 10 9 9.55228 9 9V5C9 4.44772 9.44772 4 10 4H12V2H10C9.44772 2 9 1.55228 9 1C9 0.447715 9.44772 0 10 0H15C15.5523 0 16 0.447715 16 1C16 1.55228 15.5523 2 15 2H13V4H15C15.5523 4 16 4.44772 16 5V9C16 9.55228 15.5523 10 15 10H13V12H15C15.5523 12 16 12.4477 16 13V15C16 15.5523 15.5523 16 15 16H1C0.447715 16 0 15.5523 0 15V13C0 12.4477 0.447715 12 1 12H3V10H1C0.447715 10 0 9.55228 0 9V5C6.4426e-08 4.44772 0.447715 4 1 4H3V2H1C0.447715 2 0 1.55228 0 1C0 0.447715 0.447715 0 1 0H6ZM1 15H15V13H1V15ZM1 9H6V5H1V9ZM10 9H15V5H10V9Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
);

const HorizontalIcon = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
    <path
      d="M14 12C15.1046 12 16 12.8954 16 14C16 15.1046 15.1046 16 14 16C13.0683 16 12.2877 15.3623 12.0654 14.5H3.93457C3.71235 15.3623 2.93171 16 2 16C0.89543 16 0 15.1046 0 14C0 12.8954 0.89543 12 2 12C2.93171 12 3.71235 12.6377 3.93457 13.5H12.0654C12.2877 12.6377 13.0683 12 14 12ZM2 13C1.44772 13 1 13.4477 1 14C1 14.5523 1.44772 15 2 15C2.55228 15 3 14.5523 3 14C3 13.4477 2.55228 13 2 13ZM14 13C13.4477 13 13 13.4477 13 14C13 14.5523 13.4477 15 14 15C14.5523 15 15 14.5523 15 14C15 13.4477 14.5523 13 14 13Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
    <path
      d="M14 6C15.1046 6 16 6.89543 16 8C16 9.10457 15.1046 10 14 10C13.0683 10 12.2877 9.36232 12.0654 8.5H3.93457C3.71235 9.36232 2.93171 10 2 10C0.89543 10 0 9.10457 0 8C0 6.89543 0.89543 6 2 6C2.93171 6 3.71235 6.63768 3.93457 7.5H12.0654C12.2877 6.63768 13.0683 6 14 6ZM2 7C1.44772 7 1 7.44772 1 8C1 8.55228 1.44772 9 2 9C2.55228 9 3 8.55228 3 8C3 7.44772 2.55228 7 2 7ZM14 7C13.4477 7 13 7.44772 13 8C13 8.55228 13.4477 9 14 9C14.5523 9 15 8.55228 15 8C15 7.44772 14.5523 7 14 7Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
    <path
      d="M14 0C15.1046 0 16 0.89543 16 2C16 3.10457 15.1046 4 14 4C13.0683 4 12.2877 3.36232 12.0654 2.5H3.93457C3.71235 3.36232 2.93171 4 2 4C0.89543 4 0 3.10457 0 2C0 0.89543 0.89543 0 2 0C2.93171 0 3.71235 0.637683 3.93457 1.5H12.0654C12.2877 0.637683 13.0683 0 14 0ZM2 1C1.44772 1 1 1.44772 1 2C1 2.55228 1.44772 3 2 3C2.55228 3 3 2.55228 3 2C3 1.44772 2.55228 1 2 1ZM14 1C13.4477 1 13 1.44772 13 2C13 2.55228 13.4477 3 14 3C14.5523 3 15 2.55228 15 2C15 1.44772 14.5523 1 14 1Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
  </svg>
);

const VerticalIcon = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
    <path
      d="M8 0C9.10457 0 10 0.89543 10 2C10 2.93162 9.3622 3.71129 8.5 3.93359V6.06543C9.36232 6.28765 10 7.06829 10 8C10 8.93162 9.3622 9.71129 8.5 9.93359V12.0654C9.36232 12.2877 10 13.0683 10 14C10 15.1046 9.10457 16 8 16C6.89543 16 6 15.1046 6 14C6 13.0683 6.63768 12.2877 7.5 12.0654V9.93359C6.6378 9.71129 6 8.93162 6 8C6 7.06829 6.63768 6.28765 7.5 6.06543V3.93359C6.6378 3.71129 6 2.93162 6 2C6 0.89543 6.89543 0 8 0ZM8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13ZM8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7ZM8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1Z"
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
    />
    <path d="M1.5 12.5C2.32843 12.5 3 13.1716 3 14C3 14.8284 2.32843 15.5 1.5 15.5C0.671573 15.5 0 14.8284 0 14C0 13.1716 0.671573 12.5 1.5 12.5Z" fill="currentColor" />
    <path d="M14.5 12.5C15.3284 12.5 16 13.1716 16 14C16 14.8284 15.3284 15.5 14.5 15.5C13.6716 15.5 13 14.8284 13 14C13 13.1716 13.6716 12.5 14.5 12.5Z" fill="currentColor" />
    <path d="M1.5 6.5C2.32843 6.5 3 7.17157 3 8C3 8.82843 2.32843 9.5 1.5 9.5C0.671573 9.5 0 8.82843 0 8C0 7.17157 0.671573 6.5 1.5 6.5Z" fill="currentColor" />
    <path d="M14.5 6.5C15.3284 6.5 16 7.17157 16 8C16 8.82843 15.3284 9.5 14.5 9.5C13.6716 9.5 13 8.82843 13 8C13 7.17157 13.6716 6.5 14.5 6.5Z" fill="currentColor" />
    <path d="M1.5 0.5C2.32843 0.5 3 1.17157 3 2C3 2.82843 2.32843 3.5 1.5 3.5C0.671573 3.5 0 2.82843 0 2C0 1.17157 0.671573 0.5 1.5 0.5Z" fill="currentColor" />
    <path d="M14.5 0.5C15.3284 0.5 16 1.17157 16 2C16 2.82843 15.3284 3.5 14.5 3.5C13.6716 3.5 13 2.82843 13 2C13 1.17157 13.6716 0.5 14.5 0.5Z" fill="currentColor" />
  </svg>
);

const ICONS = {
  laws: LawsIcon,
  horizontal: HorizontalIcon,
  vertical: VerticalIcon,
};

const StructureNav = () => {
  const [active, setActive] = useState<Chapter | null>(null);

  useEffect(() => {
    const update = () => {
      const viewport = window.innerHeight;
      const line = viewport * 0.45;
      const vertical = document.getElementById("commandments-vertical");
      const horizontal = document.getElementById("commandments-horizontal");
      const dock = document.getElementById("tablet-return");
      if (vertical && vertical.getBoundingClientRect().top < line) {
        setActive("vertical");
        return;
      }
      if (horizontal && horizontal.getBoundingClientRect().top < line) {
        setActive("horizontal");
        return;
      }
      const inLaws = dock && -dock.getBoundingClientRect().top > viewport * LAWS_CHAPTER;
      if (inLaws && readTabletReturn(false).depart < 0.92) {
        setActive("laws");
        return;
      }
      setActive(null);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <nav
      dir="ltr"
      aria-label="Commandment structures"
      className="flex items-center gap-2"
      style={{ position: "fixed", top: 16, right: 16, left: "auto", zIndex: 40 }}
    >
      {CHAPTERS.map((chapter) => {
        const Icon = ICONS[chapter.id];
        const lit = active === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            aria-label={chapter.label}
            aria-current={lit ? "location" : undefined}
            onClick={() => jumpTo(chapter.id)}
            className={`text-white transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${lit ? "opacity-100" : "opacity-35 hover:opacity-60"}`}
          >
            <Icon />
          </button>
        );
      })}
    </nav>
  );
};

export default StructureNav;
