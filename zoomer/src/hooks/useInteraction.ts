import { useRef, useCallback, useEffect } from "react";
import { useFractalStore } from "@/store/useFractalStore";

interface UseInteractionOptions {
  onZoom?: (factor: number, x: number, y: number) => void;
  onPan?: (dx: number, dy: number) => void;
  onClick?: (x: number, y: number) => void;
  onHover?: (x: number, y: number) => void;
}

export function useInteraction(
  containerRef: React.RefObject<HTMLElement>,
  options: UseInteractionOptions = {}
) {
  const { onZoom, onPan, onClick, onHover } = options;
  
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);
  const mousePosRef = useRef({ x: 0, y: 0 });

  const stopAnimation = useFractalStore((state) => state.stopAnimation);
  const isAnimating = useFractalStore((state) => state.animation.isAnimating);

  const getMousePosition = useCallback((e: MouseEvent | React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, [containerRef]);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isAnimating) return;
    
    const pos = getMousePosition(e);
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    
    onZoom?.(factor, pos.x, pos.y);
  }, [getMousePosition, onZoom, isAnimating]);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    if (e.button !== 0) return;
    
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    const pos = getMousePosition(e);
    lastMousePosRef.current = pos;
    dragStartPosRef.current = pos;
    
    if (isAnimating) {
      stopAnimation();
    }
  }, [getMousePosition, stopAnimation, isAnimating]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const pos = getMousePosition(e);
    mousePosRef.current = pos;
    
    onHover?.(pos.x, pos.y);
    
    if (!isDraggingRef.current) return;
    
    const dx = pos.x - lastMousePosRef.current.x;
    const dy = pos.y - lastMousePosRef.current.y;
    
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      hasDraggedRef.current = true;
    }
    
    if (hasDraggedRef.current) {
      onPan?.(dx, dy);
    }
    
    lastMousePosRef.current = pos;
  }, [getMousePosition, onPan, onHover]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    
    isDraggingRef.current = false;
    
    if (!hasDraggedRef.current) {
      const pos = getMousePosition(e);
      onClick?.(pos.x, pos.y);
    }
    
    hasDraggedRef.current = false;
  }, [getMousePosition, onClick]);

  const handleMouseLeave = useCallback(() => {
    isDraggingRef.current = false;
    hasDraggedRef.current = false;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("mousedown", handleMouseDown);
    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("mouseleave", handleMouseLeave);
    container.addEventListener("contextmenu", (e) => e.preventDefault());

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("mousedown", handleMouseDown);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [containerRef, handleWheel, handleMouseDown, handleMouseMove, handleMouseUp, handleMouseLeave]);

  return {
    isDragging: isDraggingRef.current,
    mousePosition: mousePosRef.current,
  };
}
