import { useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';

export const useAnimation = () => {
  const { tick, isPlaying } = useStore();
  const lastTimeRef = useRef<number>(performance.now());
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTimeRef.current) / 1000;
      lastTimeRef.current = currentTime;

      if (isPlaying) {
        tick(deltaTime);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, tick]);

  return null;
};
