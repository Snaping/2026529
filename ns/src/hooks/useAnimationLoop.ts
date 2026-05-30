import { useEffect, useRef } from 'react';

interface AnimationLoopOptions {
  onFrame: (deltaTime: number, elapsedTime: number) => void;
  enabled?: boolean;
  fpsLimit?: number;
}

export function useAnimationLoop({
  onFrame,
  enabled = true,
  fpsLimit
}: AnimationLoopOptions) {
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastFrameTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      return;
    }

    const animate = (time: number) => {
      if (startTimeRef.current === undefined) {
        startTimeRef.current = time;
      }

      if (previousTimeRef.current !== undefined) {
        const elapsedTime = (time - startTimeRef.current) / 1000;
        
        if (fpsLimit) {
          const frameInterval = 1000 / fpsLimit;
          if (time - lastFrameTimeRef.current < frameInterval) {
            requestRef.current = requestAnimationFrame(animate);
            return;
          }
          lastFrameTimeRef.current = time;
        }
        
        const deltaTime = (time - previousTimeRef.current) / 1000;
        onFrame(Math.min(deltaTime, 0.1), elapsedTime);
      }
      
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [onFrame, enabled, fpsLimit]);
}

export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
