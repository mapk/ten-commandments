
import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// Hebrew letters for the final state
const hebrewLeft = ['ו', 'ט', 'ח', 'י'];
const hebrewRight = ['א', 'ב', 'ג', 'ד', 'ה'];

const ScrollAnimation: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);
  
  // Update scroll progress when the user scrolls
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.body.clientHeight;
      
      // Calculate normalized scroll progress (0 to 1)
      const scrollPercentage = scrollTop / (docHeight - windowHeight);
      setScrollProgress(Math.min(Math.max(scrollPercentage * 3, 0), 1));
      
      // Determine which animation stage we're in based on scroll progress
      if (scrollProgress < 0.33) {
        setCurrentStage(0); // Initial square
      } else if (scrollProgress < 0.66) {
        setCurrentStage(1); // Split square
      } else {
        setCurrentStage(2); // 3D cubes with Hebrew letters
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initialize on mount
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrollProgress]);

  return (
    <div ref={containerRef} className="relative">
      {/* Initial state - single square */}
      <div 
        className={cn(
          "w-64 h-64 bg-animation-square border-2 border-animation-border absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500",
          currentStage > 0 ? "opacity-0" : "opacity-100"
        )}
      />

      {/* Second state - square with split line */}
      <div 
        className={cn(
          "w-64 h-64 border-2 border-animation-border absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex overflow-hidden transition-opacity duration-500",
          currentStage === 1 ? "opacity-100" : "opacity-0"
        )}
      >
        <div className="w-1/2 h-full bg-animation-square relative">
          <div className="absolute right-0 top-0 h-full w-1 bg-red-600 z-10"></div>
        </div>
        <div className="w-1/2 h-full bg-animation-square"></div>
      </div>

      {/* Third state - separated 3D cubes */}
      <div 
        className={cn(
          "perspective-1000 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-64 transition-opacity duration-500",
          currentStage === 2 ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Left cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-right"
          style={{
            '--split-distance': '-80px',
            '--cube-distance': '-80px',
            '--cube-rotation': '-30deg',
            transform: currentStage === 2 ? 'translateX(-80px) rotateY(-30deg)' : 'translateX(0) rotateY(0deg)'
          }}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible">
            {currentStage === 2 && (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-animation-cube-side">
                {hebrewLeft.map((letter, i) => (
                  <div key={i} className="text-2xl font-bold my-1">{letter}</div>
                ))}
              </div>
            )}
          </div>
          
          {/* Right side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-50 border-2 border-animation-border transform-gpu origin-left rotateY(90deg) translate-x-full"></div>
        </div>
        
        {/* Right cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-left"
          style={{
            '--split-distance': '80px',
            '--cube-distance': '80px',
            '--cube-rotation': '30deg',
            transform: currentStage === 2 ? 'translateX(80px) rotateY(30deg)' : 'translateX(0) rotateY(0deg)'
          }}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible">
            {currentStage === 2 && (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-animation-cube-side">
                {hebrewRight.map((letter, i) => (
                  <div key={i} className="text-2xl font-bold my-1">{letter}</div>
                ))}
              </div>
            )}
          </div>
          
          {/* Left side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-50 border-2 border-animation-border transform-gpu origin-right rotateY(-90deg) -translate-x-full"></div>
        </div>
      </div>

      {/* Debug info for scroll position - helpful during development */}
      {/* <div className="fixed top-4 left-4 bg-white p-2 rounded shadow z-50">
        Progress: {scrollProgress.toFixed(2)} | Stage: {currentStage}
      </div> */}
    </div>
  );
};

export default ScrollAnimation;
