import { useEffect, useRef, useState, useCallback } from 'react';
import { setupCanvas, resizeCanvas, type CanvasContext } from '../utils/canvas/renderer';

interface UseCanvasOptions {
  width?: number;
  height?: number;
  responsive?: boolean;
  onResize?: (width: number, height: number) => void;
}

export function useCanvas(options: UseCanvasOptions = {}) {
  const { width: initialWidth = 800, height: initialHeight = 600, responsive = true, onResize } = options;
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasContext | null>(null);
  const [dimensions, setDimensions] = useState({ width: initialWidth, height: initialHeight });

  const initCanvas = useCallback((canvas: HTMLCanvasElement, width: number, height: number) => {
    const ctx = setupCanvas(canvas, width, height);
    contextRef.current = ctx;
    setDimensions({ width, height });
    return ctx;
  }, []);

  const handleResize = useCallback(() => {
    if (!canvasRef.current || !contextRef.current) return;
    
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    
    if (container && responsive) {
      const rect = container.getBoundingClientRect();
      const newWidth = Math.floor(rect.width);
      const newHeight = Math.floor(rect.height || initialHeight);
      
      contextRef.current = resizeCanvas(canvas, contextRef.current, newWidth, newHeight);
      setDimensions({ width: newWidth, height: newHeight });
      onResize?.(newWidth, newHeight);
    }
  }, [responsive, initialHeight, onResize]);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    
    let width = initialWidth;
    let height = initialHeight;
    
    if (container && responsive) {
      const rect = container.getBoundingClientRect();
      width = Math.floor(rect.width);
      height = Math.floor(rect.height || initialHeight);
    }
    
    initCanvas(canvas, width, height);
    
    if (responsive) {
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [initCanvas, initialWidth, initialHeight, responsive, handleResize]);

  const getContext = useCallback(() => contextRef.current, []);

  const clear = useCallback(() => {
    if (!contextRef.current) return;
    const { ctx, width, height } = contextRef.current;
    ctx.clearRect(0, 0, width, height);
  }, []);

  return {
    canvasRef,
    getContext,
    dimensions,
    clear,
    handleResize
  };
}

export function useMousePosition(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isMouseOver, setIsMouseOver] = useState(false);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePosition({ x, y });
  }, [canvasRef]);

  const handleMouseEnter = useCallback(() => {
    setIsMouseOver(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsMouseOver(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseenter', handleMouseEnter);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseenter', handleMouseEnter);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [canvasRef, handleMouseMove, handleMouseEnter, handleMouseLeave]);

  return { mousePosition, isMouseOver };
}
