import { useEffect, useRef, useCallback } from 'react';

interface AnimationLoopOptions {
  onFrame?: (deltaTime: number, elapsedTime: number) => void;
  autoStart?: boolean;
  maxFrameRate?: number;
}

interface AnimationLoopControls {
  start: () => void;
  stop: () => void;
  reset: () => void;
  toggle: () => void;
  isRunning: boolean;
  elapsedTime: number;
}

export function useAnimationLoop(
  callback: (deltaTime: number, elapsedTime: number) => void,
  isPlaying: boolean = true,
  options: AnimationLoopOptions = {}
): AnimationLoopControls {
  const { autoStart = true, maxFrameRate } = options;
  
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  const elapsedTimeRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(isPlaying);
  const lastFrameTimeRef = useRef<number>(0);
  const callbackRef = useRef(callback);
  const frameIntervalRef = useRef<number>(maxFrameRate ? 1000 / maxFrameRate : 0);
  const isLoopStartedRef = useRef<boolean>(false);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (maxFrameRate) {
      frameIntervalRef.current = 1000 / maxFrameRate;
    } else {
      frameIntervalRef.current = 0;
    }
  }, [maxFrameRate]);

  const animate = useCallback((time: number) => {
    if (previousTimeRef.current === undefined) {
      previousTimeRef.current = time;
    }

    const deltaTime = (time - previousTimeRef.current) / 1000;
    previousTimeRef.current = time;

    if (isRunningRef.current) {
      const timeSinceLastFrame = time - lastFrameTimeRef.current;
      
      if (timeSinceLastFrame >= frameIntervalRef.current) {
        elapsedTimeRef.current += deltaTime;
        callbackRef.current(deltaTime, elapsedTimeRef.current);
        lastFrameTimeRef.current = time;
      }
    }

    requestRef.current = requestAnimationFrame(animate);
  }, []);

  const startLoop = useCallback(() => {
    if (!isLoopStartedRef.current) {
      isLoopStartedRef.current = true;
      requestRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);

  const start = useCallback(() => {
    isRunningRef.current = true;
    previousTimeRef.current = undefined;
    startLoop();
  }, [startLoop]);

  const stop = useCallback(() => {
    isRunningRef.current = false;
  }, []);

  const reset = useCallback(() => {
    elapsedTimeRef.current = 0;
    previousTimeRef.current = undefined;
    lastFrameTimeRef.current = 0;
  }, []);

  const toggle = useCallback(() => {
    isRunningRef.current = !isRunningRef.current;
    if (isRunningRef.current) {
      previousTimeRef.current = undefined;
      startLoop();
    }
  }, [startLoop]);

  useEffect(() => {
    isRunningRef.current = isPlaying;
    if (isPlaying) {
      startLoop();
    }
  }, [isPlaying, startLoop]);

  useEffect(() => {
    if (autoStart) {
      startLoop();
    }

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        isLoopStartedRef.current = false;
      }
    };
  }, [animate, autoStart, startLoop]);

  return {
    start,
    stop,
    reset,
    toggle,
    isRunning: isRunningRef.current,
    elapsedTime: elapsedTimeRef.current,
  };
}

export default useAnimationLoop;
