import { useRef, useEffect, useCallback, useMemo } from 'react';

interface UseCanvasAnimationOptions {
  onFrame?: (time: number, deltaTime: number) => void;
  enabled?: boolean;
  maxFps?: number;
}

export const useCanvasAnimation = (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  draw: (ctx: CanvasRenderingContext2D, time: number, deltaTime: number) => void,
  options: UseCanvasAnimationOptions = {}
) => {
  const { onFrame, enabled = true, maxFps = 30 } = options;
  
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const lastDrawTimeRef = useRef<number>(0);
  const frameInterval = useMemo(() => 1000 / maxFps, [maxFps]);
  
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
  }, [canvasRef]);
  
  const animate = useCallback((currentTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const deltaTime = lastTimeRef.current ? currentTime - lastTimeRef.current : 16;
    lastTimeRef.current = currentTime;
    
    const timeSinceLastDraw = currentTime - lastDrawTimeRef.current;
    
    if (timeSinceLastDraw >= frameInterval) {
      const time = currentTime * 0.001;
      draw(ctx, time, deltaTime * 0.001);
      
      if (onFrame) {
        onFrame(time, deltaTime * 0.001);
      }
      
      lastDrawTimeRef.current = currentTime - (timeSinceLastDraw % frameInterval);
    }
    
    animationRef.current = requestAnimationFrame(animate);
  }, [canvasRef, draw, onFrame, frameInterval]);
  
  useEffect(() => {
    if (!enabled) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = undefined;
      }
      return;
    }
    
    resizeCanvas();
    
    let resizeTimeout: number;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(resizeCanvas, 100);
    };
    
    window.addEventListener('resize', handleResize);
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [enabled, animate, resizeCanvas]);
  
  return {
    resizeCanvas,
  };
};

export default useCanvasAnimation;
