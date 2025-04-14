
import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';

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
    
    // Enhanced separation and improved perspective angle for 3D effect
    const translateX = currentStage >= 2 ? '-150px' : '0';
    const translateZ = currentStage >= 2 ? '-50px' : '0';
    const rotateY = currentStage >= 2 ? '-45deg' : '0deg';
    const rotateX = currentStage >= 2 ? '15deg' : '0deg';
    
    return {
      transform: `translateX(${translateX}) translateZ(${translateZ}) rotateY(${rotateY}) rotateX(${rotateX})`
    };
  };

  const getRightCubeStyle = () => {
    if (currentStage < 2) return {};
    
    // Enhanced separation and improved perspective angle for 3D effect
    const translateX = currentStage >= 2 ? '150px' : '0';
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
          "w-80 h-80 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500",
          currentStage > 0 ? "opacity-0" : "opacity-100"
        )}
      >
        <img 
          src="/lovable-uploads/75a87fb0-6e46-4408-8ad0-3b2a290f805f.png" 
          alt="Square" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Second state - square with split line */}
      <div 
        className={cn(
          "w-80 h-80 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500",
          currentStage === 1 ? "opacity-100" : "opacity-0"
        )}
      >
        <img 
          src="/lovable-uploads/55cf52f5-a88b-4c23-b8ec-2a0d156c7152.png" 
          alt="Split Square" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Third state - separated 3D cubes without letters */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-80 transition-opacity duration-500",
          currentStage === 2 ? "opacity-100" : "opacity-0"
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-40 h-80 origin-right transition-transform duration-500"
          style={getLeftCubeStyle()}
        >
          <img 
            src="/lovable-uploads/7d2d37f8-51b8-440f-9bff-3950e147d21b.png" 
            alt="Left Cube" 
            className="w-full h-full object-contain"
          />
        </div>
        
        {/* Right cube */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-40 h-80 origin-left transition-transform duration-500"
          style={getRightCubeStyle()}
        >
          <img 
            src="/lovable-uploads/31baaf72-af33-43f8-8c0b-5d9868525b15.png" 
            alt="Right Cube" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* Fourth state - separated 3D cubes with Hebrew letters */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-80 transition-opacity duration-500",
          currentStage === 3 ? "opacity-100" : "opacity-0"
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube with letters */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-40 h-80 origin-right transition-transform duration-500"
          style={getLeftCubeStyle()}
        >
          <img 
            src="/lovable-uploads/7cc77a04-4aa2-446b-b050-4757c8449cbf.png" 
            alt="Left Cube with Letters" 
            className="w-full h-full object-contain"
          />
        </div>
        
        {/* Right cube with letters */}
        <div 
          className="preserve-3d absolute left-1/2 top-0 w-40 h-80 origin-left transition-transform duration-500"
          style={getRightCubeStyle()}
        >
          <img 
            src="/lovable-uploads/21ea29f6-582c-4c40-8e4c-90a422143510.png" 
            alt="Right Cube with Letters" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default ScrollAnimation;
