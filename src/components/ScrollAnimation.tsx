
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
      setCurrentStage(2); // Cubes (without letters)
    } else {
      setCurrentStage(3); // Cubes with Hebrew letters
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

      {/* Cubes (without letters) - stage 2 */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 w-80",
          currentStage === 2 ? "opacity-100 scale-100" : "opacity-0 scale-95"
        )}
      >
        <img 
          src="/lovable-uploads/9670af23-d17c-4289-9ddc-9fe4b99b4d4e.png" 
          alt="Cubes" 
          className="w-full object-contain"
        />
      </div>

      {/* Cubes with Hebrew letters - stage 3 */}
      <div 
        className={cn(
          "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 w-80",
          currentStage === 3 ? "opacity-100" : "opacity-0"
        )}
      >
        <img 
          src="/lovable-uploads/d8691458-b31a-4864-aa7b-764e3b08a230.png" 
          alt="Cubes with Hebrew Letters" 
          className="w-full object-contain"
        />
      </div>
    </div>
  );
};

export default ScrollAnimation;
