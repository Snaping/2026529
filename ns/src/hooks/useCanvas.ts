import { useRef, useEffect, useCallback } from 'react';

interface CanvasSize {
  width: number;
  height: number;
}

interface UseCanvasOptions {
  onResize?: (size: CanvasSize) => void;
  autoResize?: boolean;
  pixelRatio?: number;
}

export function useCanvas<T extends HTMLCanvasElement = HTMLCanvasElement>({
  onResize,
  autoResize = true,
  pixelRatio
}: UseCanvasOptions = {}) {
  const canvasRef = useRef<T>(null);
  const sizeRef = useRef<CanvasSize>({ width: 0, height: 0 });

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = pixelRatio || window.devicePixelRatio || 1;

    const width = rect.width;
    const height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    sizeRef.current = { width, height };
    onResize?.({ width, height });
  }, [onResize, pixelRatio]);

  useEffect(() => {
    if (!autoResize) return;

    resizeCanvas();

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [autoResize, resizeCanvas]);

  const getContext = useCallback((contextType: '2d' = '2d') => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext(contextType);
  }, []);

  const getSize = useCallback(() => sizeRef.current, []);

  const clear = useCallback(() => {
    const ctx = getContext();
    const size = sizeRef.current;
    if (!ctx) return;
    ctx.clearRect(0, 0, size.width, size.height);
  }, [getContext]);

  return {
    canvasRef,
    getContext,
    getSize,
    clear,
    resizeCanvas
  };
}

export function useOffscreenCanvas(width: number, height: number) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvasRef.current = canvas;

    return () => {
      canvasRef.current = null;
    };
  }, [width, height]);

  const getContext = useCallback(() => {
    return canvasRef.current?.getContext('2d') || null;
  }, []);

  const getCanvas = useCallback(() => canvasRef.current, []);

  return { getContext, getCanvas };
}
