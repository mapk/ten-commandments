
import { useState, useEffect } from 'react';

interface ScrollAnimationOptions {
  threshold?: number[];
  rootMargin?: string;
}

export function useScrollAnimation(
  options: ScrollAnimationOptions = {}
) {
  const { threshold = [0, 0.2, 0.4, 0.6, 0.8, 1], rootMargin = "0px" } = options;
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      
      // Calculate how far down the page we've scrolled
      const scrollPercent = scrollTop / (documentHeight - windowHeight);
      setScrollProgress(Math.min(Math.max(scrollPercent, 0), 1));
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initialize values

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // This hook could be expanded with more functionality like IntersectionObserver
  // to detect when elements come into view

  return {
    scrollProgress,
    isVisible,
  };
}
