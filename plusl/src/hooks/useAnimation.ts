import { useEffect, useRef, useCallback } from 'react';

interface UseAnimationOptions {
  isPlaying?: boolean;
  playbackSpeed?: number;
  duration?: number;
  onUpdate?: (currentTime: number, deltaTime: number) => void;
  onComplete?: () => void;
}

export function useAnimation(isPlaying: boolean = true, options: Omit<UseAnimationOptions, 'isPlaying'> = {}) {
  const {
    playbackSpeed = 1.0,
    duration = 10,
    onUpdate,
    onComplete
  } = options;

  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  const currentTimeRef = useRef<number>(0);
  const lastDeltaTimeRef = useRef<number>(0);
  const isPlayingRef = useRef(isPlaying);
  const playbackSpeedRef = useRef(playbackSpeed);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  const animate = useCallback((time: number) => {
    if (previousTimeRef.current === undefined) {
      previousTimeRef.current = time;
    }

    const deltaTime = (time - previousTimeRef.current) / 1000;
    previousTimeRef.current = time;
    lastDeltaTimeRef.current = deltaTime;

    if (isPlayingRef.current) {
      currentTimeRef.current += deltaTime * playbackSpeedRef.current;
      
      if (currentTimeRef.current >= duration) {
        currentTimeRef.current = 0;
        onComplete?.();
      }
      
      onUpdate?.(currentTimeRef.current, deltaTime);
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [duration, onUpdate, onComplete]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [animate]);

  const reset = useCallback(() => {
    currentTimeRef.current = 0;
    previousTimeRef.current = undefined;
  }, []);

  const seek = useCallback((time: number) => {
    currentTimeRef.current = Math.max(0, Math.min(time, duration));
  }, [duration]);

  const getDeltaTime = useCallback(() => {
    return lastDeltaTimeRef.current * playbackSpeedRef.current;
  }, []);

  return {
    currentTime: currentTimeRef.current,
    reset,
    seek,
    getDeltaTime
  };
}

export function useCanvasAnimation(
  renderCallback: (ctx: CanvasRenderingContext2D, time: number, deltaTime: number) => void,
  dependencies: unknown[] = []
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  const startTimeRef = useRef<number>(0);

  const animate = useCallback((time: number) => {
    if (previousTimeRef.current === undefined) {
      previousTimeRef.current = time;
      startTimeRef.current = time;
    }

    const deltaTime = (time - previousTimeRef.current) / 1000;
    previousTimeRef.current = time;
    const elapsedTime = (time - startTimeRef.current) / 1000;

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderCallback(ctx, elapsedTime, deltaTime);
      }
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [renderCallback]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [animate, ...dependencies]);

  return canvasRef;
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
