import { useEffect, useRef } from 'react';
import { StarField, MeteorManager } from '../../utils/canvas/particles';
import { clearCanvas } from '../../utils/canvas/renderer';
import type { StarBackgroundProps } from '../../types/components';

export default function StarBackground({
  starCount = 200,
  interactive = false,
  className = ''
}: StarBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starFieldRef = useRef<StarField | null>(null);
  const meteorManagerRef = useRef<MeteorManager | null>(null);
  const animationRef = useRef<number>();
  const previousTimeRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;

    const resizeCanvas = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      if (starFieldRef.current) {
        starFieldRef.current.resize(width, height);
      }
      if (meteorManagerRef.current) {
        meteorManagerRef.current.resize(width, height);
      }
    };

    resizeCanvas();

    starFieldRef.current = new StarField(starCount, window.innerWidth, window.innerHeight, interactive);
    meteorManagerRef.current = new MeteorManager(5, window.innerWidth, window.innerHeight);

    const handleMouseMove = (e: MouseEvent) => {
      if (starFieldRef.current && interactive) {
        starFieldRef.current.setMousePosition(e.clientX, e.clientY);
      }
    };

    if (interactive) {
      window.addEventListener('mousemove', handleMouseMove);
    }

    window.addEventListener('resize', resizeCanvas);

    const animate = (time: number) => {
      if (previousTimeRef.current === undefined) {
        previousTimeRef.current = time;
      }

      const deltaTime = (time - previousTimeRef.current) / 1000;
      previousTimeRef.current = time;

      const width = window.innerWidth;
      const height = window.innerHeight;

      clearCanvas(ctx, width, height);

      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#050810');
      gradient.addColorStop(0.5, '#0a0e27');
      gradient.addColorStop(1, '#1a1435');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const nebulaGradient1 = ctx.createRadialGradient(
        width * 0.2, height * 0.3, 0,
        width * 0.2, height * 0.3, width * 0.5
      );
      nebulaGradient1.addColorStop(0, 'rgba(101, 68, 181, 0.08)');
      nebulaGradient1.addColorStop(1, 'transparent');
      ctx.fillStyle = nebulaGradient1;
      ctx.fillRect(0, 0, width, height);

      const nebulaGradient2 = ctx.createRadialGradient(
        width * 0.8, height * 0.7, 0,
        width * 0.8, height * 0.7, width * 0.5
      );
      nebulaGradient2.addColorStop(0, 'rgba(0, 212, 255, 0.05)');
      nebulaGradient2.addColorStop(1, 'transparent');
      ctx.fillStyle = nebulaGradient2;
      ctx.fillRect(0, 0, width, height);

      if (starFieldRef.current) {
        starFieldRef.current.update(deltaTime);
        starFieldRef.current.render(ctx);
      }

      if (meteorManagerRef.current) {
        meteorManagerRef.current.update(deltaTime);
        meteorManagerRef.current.render(ctx);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
      if (interactive) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [starCount, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ zIndex: -1 }}
    />
  );
}
