import { useEffect, useRef } from 'react';
import { useJuliaStore } from '@/store/useJuliaStore';

export function useKeyboardNavigation() {
  const { move, zoomIn, zoomOut, resetView, setIsAnimating, isAnimating } = useJuliaStore();
  const keysPressed = useRef<Set<string>>(new Set());
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());

      if (e.key.toLowerCase() === 'r') {
        resetView();
      }

      if (e.key === ' ') {
        e.preventDefault();
        setIsAnimating(!isAnimating);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [resetView, setIsAnimating, isAnimating]);

  useEffect(() => {
    const updateMovement = () => {
      let dx = 0;
      let dy = 0;

      if (keysPressed.current.has('arrowleft') || keysPressed.current.has('a')) {
        dx -= 1;
      }
      if (keysPressed.current.has('arrowright') || keysPressed.current.has('d')) {
        dx += 1;
      }
      if (keysPressed.current.has('arrowup') || keysPressed.current.has('w')) {
        dy -= 1;
      }
      if (keysPressed.current.has('arrowdown') || keysPressed.current.has('s')) {
        dy += 1;
      }

      if (keysPressed.current.has('+') || keysPressed.current.has('=')) {
        zoomIn();
        keysPressed.current.delete('+');
        keysPressed.current.delete('=');
      }
      if (keysPressed.current.has('-') || keysPressed.current.has('_')) {
        zoomOut();
        keysPressed.current.delete('-');
        keysPressed.current.delete('_');
      }

      if (dx !== 0 || dy !== 0) {
        move(dx, dy);
      }

      animationFrameRef.current = requestAnimationFrame(updateMovement);
    };

    animationFrameRef.current = requestAnimationFrame(updateMovement);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [move, zoomIn, zoomOut]);
}
