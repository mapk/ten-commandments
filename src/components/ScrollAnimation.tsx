
import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';

const ScrollAnimation: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollProgress } = useScrollAnimation();
  const [currentStage, setCurrentStage] = useState(0);
  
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

  return (
    <div ref={containerRef} className="relative w-80" style={{ perspective: '1500px' }}>
      {/* Initial square */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 w-80",
          currentStage > 0 ? "opacity-0" : "opacity-100"
        )}
      >
        <img 
          src="/lovable-uploads/75a87fb0-6e46-4408-8ad0-3b2a290f805f.png" 
          alt="Square" 
          className="w-full object-contain"
        />
      </div>

      {/* Split square - stage 1 */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 w-80",
          currentStage === 1 ? "opacity-100" : "opacity-0",
          currentStage > 1 ? "scale-90" : "scale-100" // Scale down as it transitions out
        )}
      >
        <img 
          src="/lovable-uploads/55cf52f5-a88b-4c23-b8ec-2a0d156c7152.png" 
          alt="Split Square" 
          className="w-full object-contain"
        />
      </div>

      {/* 3D cubes - stage 2 */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-80 transition-all duration-700",
          currentStage < 2 ? "opacity-0 scale-95" : "opacity-100 scale-100", // Fade and scale in
          currentStage > 2 ? "opacity-0" : "" // Fade out for next stage
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube */}
        <div 
          className={cn(
            "preserve-3d absolute transition-all duration-700",
            currentStage >= 2 ? "left-0 opacity-100" : "left-1/4 opacity-0"
          )}
          style={{
            width: '40%',
            height: '80%',
            top: '10%',
            transform: currentStage >= 2 
              ? 'translateZ(-30px) rotateY(-10deg) rotateX(5deg)' 
              : 'translateZ(0) rotateY(0deg) rotateX(0deg)'
          }}
        >
          <img 
            src="/lovable-uploads/7d2d37f8-51b8-440f-9bff-3950e147d21b.png" 
            alt="Left Cube" 
            className="w-full h-full object-contain"
          />
        </div>
        
        {/* Right cube */}
        <div 
          className={cn(
            "preserve-3d absolute transition-all duration-700", 
            currentStage >= 2 ? "right-0 opacity-100" : "right-1/4 opacity-0"
          )}
          style={{
            width: '40%',
            height: '80%',
            top: '10%',
            transform: currentStage >= 2 
              ? 'translateZ(-30px) rotateY(10deg) rotateX(5deg)' 
              : 'translateZ(0) rotateY(0deg) rotateX(0deg)'
          }}
        >
          <img 
            src="/lovable-uploads/31baaf72-af33-43f8-8c0b-5d9868525b15.png" 
            alt="Right Cube" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 3D cubes with Hebrew letters - stage 3 */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-80 transition-opacity duration-700",
          currentStage === 3 ? "opacity-100" : "opacity-0"
        )}
        style={{ perspective: '1500px' }}
      >
        {/* Left cube with letters */}
        <div 
          className="preserve-3d absolute left-0 top-[10%] transition-all duration-700"
          style={{
            width: '40%',
            height: '80%',
            transform: 'translateZ(-30px) rotateY(-10deg) rotateX(5deg)'
          }}
        >
          <img 
            src="/lovable-uploads/7cc77a04-4aa2-446b-b050-4757c8449cbf.png" 
            alt="Left Cube with Letters" 
            className="w-full h-full object-contain"
          />
        </div>
        
        {/* Right cube with letters */}
        <div 
          className="preserve-3d absolute right-0 top-[10%] transition-all duration-700"
          style={{
            width: '40%',
            height: '80%',
            transform: 'translateZ(-30px) rotateY(10deg) rotateX(5deg)'
          }}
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
