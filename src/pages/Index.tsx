import React, { useEffect, useState } from "react";
import ScrollAnimation from "@/components/ScrollAnimation";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const Index = () => {
  const { scrollProgress } = useScrollAnimation();
  const [backgroundColor, setBackgroundColor] = useState<string>("#261616"); // Start with dark-red

  useEffect(() => {
    if (scrollProgress < 0.15) {
      setBackgroundColor("#261616"); // dark-red
    } else if (scrollProgress < 0.35) {
      // Interpolate between dark-red and red
      const redValue = Math.floor(
        94 + ((scrollProgress - 0.15) * (250 - 94)) / 0.7 // Change to 0.7 for a smoother transition
      );
      setBackgroundColor(`rgb(${redValue}, 40, 40)`); // Interpolated color
    } else {
      setBackgroundColor("#FD5466"); // red
    }
  }, [scrollProgress]);

  return (
    <div
      className="min-h-[400vh] flex flex-col"
      style={{ backgroundColor, transition: "background-color 0.5s ease" }}
    >
      {/* First section with instruction */}
      <div className="h-screen flex flex-col items-center justify-center text-light-red">
        <h1 className="text-5xl text-blue text-center mb-8 font-light tracking-wide gothic-text">
          Ten
          <br /> Commandments
        </h1>
        <div className="flex flex-row gap-12 mb-12 text-2xl text-red">
          <div className="flex flex-col gap-2 text-right">
            <p>לֹ֥֖א תִּֿרְצָ֖͏ֽח</p>
            <p>לֹ֣֖א תִּֿנְאָ֑͏ֽף</p>
            <p>לֹ֣֖א תִּֿגְנֹֽ֔ב</p>
            <p>לֹֽא תַעֲנֶ֥ה</p>
            <p>לֹ֥א תַחְמֹ֖ד</p>
          </div>
          <div className="flex flex-col gap-2 text-right">
            <p>אָנכִי יְהוָה</p>
            <p>לֹֽ֣א יִהְיֶֽה</p>
            <p>לֹ֥א תִשָּׂ֛א</p>
            <p>זָכ֛וֹר֩ אֶת</p>
            <p>כַּבֵּ֥ד אֶת</p>
          </div>
        </div>

        <div className="animate-bounce text-blue">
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
          >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Second section with animation */}
      <div className="sticky top-0 h-screen flex items-center justify-center">
        <ScrollAnimation />
      </div>

      {/* Additional empty sections to allow for scrolling */}
      <div className="h-screen"></div>
      <div className="h-screen"></div>
    </div>
  );
};

export default Index;
