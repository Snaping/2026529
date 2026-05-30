import { useRef, useEffect, useCallback } from 'react';

export function useCanvas(drawCallback: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    drawCallback(ctx, rect.width, rect.height);
  }, [drawCallback]);

  useEffect(() => {
    draw();
  }, [draw]);

  return { canvasRef, draw };
}
