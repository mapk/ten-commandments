
import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';

// Hebrew letters for the final state
const hebrewLeft = ['ו', 'ט', 'ח', 'י'];
const hebrewRight = ['א', 'ב', 'ג', 'ד', 'ה'];

const ScrollAnimation: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollProgress } = useScrollAnimation();
  const [currentStage, setCurrentStage] = useState(0);
  
  // Update animation stage based on scroll progress
  useEffect(() => {
    if (scrollProgress < 0.2) {
      setCurrentStage(0); // Initial square
    } else if (scrollProgress < 0.5) {
      setCurrentStage(1); // Split square
    } else if (scrollProgress < 0.8) {
      setCurrentStage(2); // 3D cubes
    } else {
      setCurrentStage(3); // 3D cubes with Hebrew letters
    }
  }, [scrollProgress]);

  // Calculate transform values based on current stage
  const getLeftCubeStyle = () => {
    if (currentStage < 2) return {};
    
    // Enhanced separation and improved perspective angle
    const translateX = currentStage >= 2 ? '-120px' : '0';
    const translateZ = currentStage >= 2 ? '-50px' : '0';
    const rotateY = currentStage >= 2 ? '-45deg' : '0deg';
    const rotateX = currentStage >= 2 ? '15deg' : '0deg';
    
    return {
      transform: `translateX(${translateX}) translateZ(${translateZ}) rotateY(${rotateY}) rotateX(${rotateX})`
    };
  };

  const getRightCubeStyle = () => {
    if (currentStage < 2) return {};
    
    // Enhanced separation and improved perspective angle
    const translateX = currentStage >= 2 ? '120px' : '0';
    const translateZ = currentStage >= 2 ? '-50px' : '0';
    const rotateY = currentStage >= 2 ? '45deg' : '0deg';
    const rotateX = currentStage >= 2 ? '15deg' : '0deg';
    
    return {
      transform: `translateX(${translateX}) translateZ(${translateZ}) rotateY(${rotateY}) rotateX(${rotateX})`
    };
  };

  return (
    <div ref={containerRef} className="relative" style={{ perspective: '1500px' }}>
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

      {/* Third state - separated 3D cubes without letters */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-64 transition-opacity duration-500",
          currentStage === 2 ? "opacity-100" : "opacity-0"
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-right transition-transform duration-500 shadow-lg"
          style={getLeftCubeStyle()}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible"></div>
          
          {/* Right side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-70 border-2 border-animation-border transform-gpu origin-left rotateY(90deg) translate-x-full"></div>
          
          {/* Top side */}
          <div className="absolute w-full h-20 bg-animation-square bg-opacity-80 border-2 border-animation-border transform-gpu origin-bottom rotateX(-90deg) -translate-y-full"></div>
        </div>
        
        {/* Right cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-left transition-transform duration-500 shadow-lg"
          style={getRightCubeStyle()}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible"></div>
          
          {/* Left side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-70 border-2 border-animation-border transform-gpu origin-right rotateY(-90deg) -translate-x-full"></div>
          
          {/* Top side */}
          <div className="absolute w-full h-20 bg-animation-square bg-opacity-80 border-2 border-animation-border transform-gpu origin-bottom rotateX(-90deg) -translate-y-full"></div>
        </div>
      </div>

      {/* Fourth state - separated 3D cubes with Hebrew letters */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-64 transition-opacity duration-500",
          currentStage === 3 ? "opacity-100" : "opacity-0"
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-right transition-transform duration-500 shadow-lg"
          style={getLeftCubeStyle()}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible">
            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-animation-cube-side">
              {hebrewLeft.map((letter, i) => (
                <div key={i} className="text-2xl font-bold my-1 hebrew-text">{letter}</div>
              ))}
            </div>
          </div>
          
          {/* Right side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-70 border-2 border-animation-border transform-gpu origin-left rotateY(90deg) translate-x-full"></div>
          
          {/* Top side */}
          <div className="absolute w-full h-20 bg-animation-square bg-opacity-80 border-2 border-animation-border transform-gpu origin-bottom rotateX(-90deg) -translate-y-full"></div>
        </div>
        
        {/* Right cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-32 h-64 origin-left transition-transform duration-500 shadow-lg"
          style={getRightCubeStyle()}
        >
          {/* Front side */}
          <div className="absolute w-full h-full bg-animation-square border-2 border-animation-border transform-gpu backface-visibility-visible">
            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-animation-cube-side">
              {hebrewRight.map((letter, i) => (
                <div key={i} className="text-2xl font-bold my-1 hebrew-text">{letter}</div>
              ))}
            </div>
          </div>
          
          {/* Left side */}
          <div className="absolute w-20 h-full bg-animation-square bg-opacity-70 border-2 border-animation-border transform-gpu origin-right rotateY(-90deg) -translate-x-full"></div>
          
          {/* Top side */}
          <div className="absolute w-full h-20 bg-animation-square bg-opacity-80 border-2 border-animation-border transform-gpu origin-bottom rotateX(-90deg) -translate-y-full"></div>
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
