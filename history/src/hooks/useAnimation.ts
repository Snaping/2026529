import { useState, useEffect, useCallback } from 'react';

export const useAnimation = (duration: number = 1000) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [progress, setProgress] = useState(0);

  const startAnimation = useCallback(() => {
    setIsAnimating(true);
    setProgress(0);
  }, []);

  const resetAnimation = useCallback(() => {
    setIsAnimating(false);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!isAnimating) return;

    const startTime = performance.now();
    let animationFrame: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const newProgress = Math.min(elapsed / duration, 1);
      setProgress(newProgress);

      if (newProgress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isAnimating, duration]);

  return {
    isAnimating,
    progress,
    startAnimation,
    resetAnimation,
  };
};

export const useInView = (options: IntersectionObserverInit = {}) => {
  const [isInView, setIsInView] = useState(false);
  const [ref, setRef] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!ref) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.1, ...options }
    );

    observer.observe(ref);

    return () => {
      observer.disconnect();
    };
  }, [ref, options]);

  return { ref: setRef, isInView };
};

export const useStaggeredAnimation = (count: number, interval: number = 100) => {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount >= count) return;

    const timer = setTimeout(() => {
      setVisibleCount(prev => prev + 1);
    }, interval);

    return () => clearTimeout(timer);
  }, [visibleCount, count, interval]);

  const reset = useCallback(() => {
    setVisibleCount(0);
  }, []);

  const start = useCallback(() => {
    setVisibleCount(1);
  }, []);

  return {
    visibleCount,
    reset,
    start,
    isVisible: (index: number) => index < visibleCount,
  };
};

export const useThemeTransition = () => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const startTransition = useCallback((callback?: () => void) => {
    setIsTransitioning(true);
    setTimeout(() => {
      callback?.();
      setTimeout(() => {
        setIsTransitioning(false);
      }, 400);
    }, 400);
  }, []);

  return {
    isTransitioning,
    startTransition,
  };
};
