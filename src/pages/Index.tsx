
import React from 'react';
import ScrollAnimation from '@/components/ScrollAnimation';

const Index = () => {
  return (
    <div className="min-h-[400vh] bg-animation-bg flex flex-col">
      {/* First section with instruction */}
      <div className="h-screen flex flex-col items-center justify-center text-white">
        <h1 className="text-4xl font-bold mb-8">Scroll Down Animation</h1>
        <p className="text-xl mb-12">Scroll down to see the transformation</p>
        <div className="animate-bounce">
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
            <path d="M12 5v14"/>
            <path d="m19 12-7 7-7-7"/>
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
