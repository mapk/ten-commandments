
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
  const [elementInView, setElementInView] = useState<Element | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      
      // Calculate how far down the page we've scrolled
      // Normalize to a value between 0 and 1
      const scrollPercent = scrollTop / (documentHeight - windowHeight);
      
      // Apply smooth interpolation for better transitions
      const smoothedProgress = Math.min(Math.max(scrollPercent, 0), 1);
      setScrollProgress(smoothedProgress);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initialize values

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Set up IntersectionObserver if needed in the future
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
          if (entry.isIntersecting) {
            setElementInView(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    return () => {
      if (elementInView) {
        observer.unobserve(elementInView);
      }
    };
  }, [elementInView, threshold, rootMargin]);

  const observe = (element: Element) => {
    if (typeof IntersectionObserver !== 'undefined' && element) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            setIsVisible(entry.isIntersecting);
            if (entry.isIntersecting) {
              setElementInView(entry.target);
            }
          });
        },
        { threshold, rootMargin }
      );
      
      observer.observe(element);
      return () => observer.unobserve(element);
    }
    
    return () => {};
  };

  return {
    scrollProgress,
    isVisible,
    observe
  };
}
