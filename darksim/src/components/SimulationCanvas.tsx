import { useRef, useEffect, useCallback } from 'react';
import { Simulation } from '@/engine';
import { useSimulationStore } from '@/store/simulationStore';
import { presets } from '@/engine/presets';

export default function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<Simulation | null>(null);
  const animRef = useRef<number>(0);
  const starsRef = useRef<{ x: number; y: number; r: number; a: number }[]>([]);
  const mouseRef = useRef<{ x: number; y: number; down: boolean }>({ x: 0, y: 0, down: false });
  const frameCountRef = useRef(0);

  const {
    G, softening, dt, damping, particleCount,
    isPlaying, activePreset, interactionMode,
    updateStats, setPanelOpen, setScienceOpen,
  } = useSimulationStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = rect?.width || window.innerWidth;
    const h = rect?.height || window.innerHeight;

    canvas.width = w;
    canvas.height = h;

    const stars = [];
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        a: Math.random() * 0.5 + 0.2,
      });
    }
    starsRef.current = stars;

    const presetIndex = presets.findIndex(p => p.name === activePreset);
    simRef.current = new Simulation(
      { G, softening, dt, damping, particleCount },
      w, h
    );
    if (presetIndex >= 0) {
      simRef.current.setPreset(presetIndex);
    }
  }, []);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.params.G = G;
      simRef.current.params.softening = softening;
      simRef.current.params.dt = dt;
      simRef.current.params.damping = damping;
    }
  }, [G, softening, dt, damping]);

  useEffect(() => {
    const presetIndex = presets.findIndex(p => p.name === activePreset);
    if (simRef.current && presetIndex >= 0) {
      simRef.current.setPreset(presetIndex);
    }
  }, [activePreset]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width || window.innerWidth;
      const h = rect?.height || window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      if (simRef.current) {
        simRef.current.width = w;
        simRef.current.height = h;
      }
      const stars = [];
      for (let i = 0; i < 150; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 0.3,
          a: Math.random() * 0.5 + 0.2,
        });
      }
      starsRef.current = stars;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const render = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const sim = simRef.current;
    if (!sim) return;

    ctx.fillStyle = 'rgba(10, 10, 26, 0.15)';
    ctx.fillRect(0, 0, width, height);

    for (const star of starsRef.current) {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 210, 255, ${star.a})`;
      ctx.fill();
    }

    for (const p of sim.particles) {
      const glowRadius = p.radius * 4;
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
      gradient.addColorStop(0, `hsla(${p.hue}, 100%, 70%, 0.4)`);
      gradient.addColorStop(0.5, `hsla(${p.hue}, 100%, 50%, 0.1)`);
      gradient.addColorStop(1, `hsla(${p.hue}, 100%, 50%, 0)`);
      ctx.beginPath();
      ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 100%, 80%, 0.9)`;
      ctx.fill();
    }

    const mouse = mouseRef.current;
    if (mouse.x > 0 && mouse.y > 0) {
      const indicatorRadius = 40;
      const indicatorGradient = ctx.createRadialGradient(
        mouse.x, mouse.y, 0, mouse.x, mouse.y, indicatorRadius
      );

      if (interactionMode === 'attract') {
        indicatorGradient.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
        indicatorGradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
      } else if (interactionMode === 'repel') {
        indicatorGradient.addColorStop(0, 'rgba(255, 107, 53, 0.15)');
        indicatorGradient.addColorStop(1, 'rgba(255, 107, 53, 0)');
      } else {
        indicatorGradient.addColorStop(0, 'rgba(0, 255, 136, 0.15)');
        indicatorGradient.addColorStop(1, 'rgba(0, 255, 136, 0)');
      }

      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, indicatorRadius, 0, Math.PI * 2);
      ctx.fillStyle = indicatorGradient;
      ctx.fill();

      ctx.strokeStyle = interactionMode === 'attract'
        ? 'rgba(0, 212, 255, 0.3)'
        : interactionMode === 'repel'
          ? 'rgba(255, 107, 53, 0.3)'
          : 'rgba(0, 255, 136, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 20, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, [interactionMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const animate = () => {
      const sim = simRef.current;
      if (!sim) return;

      if (isPlaying) {
        const mouse = mouseRef.current;
        if (mouse.down) {
          if (interactionMode === 'attract') {
            sim.applyForceAt(mouse.x, mouse.y, 500);
          } else if (interactionMode === 'repel') {
            sim.applyForceAt(mouse.x, mouse.y, -500);
          }
        }
        sim.step();
      }

      render(ctx, canvas.width, canvas.height);

      frameCountRef.current++;
      if (frameCountRef.current % 5 === 0) {
        updateStats(sim.getStats());
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
      }
    };
  }, [isPlaying, interactionMode, render, updateStats]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (interactionMode === 'add') {
      simRef.current?.addParticle(x, y, 5);
    }
    mouseRef.current = { x, y, down: true };
  }, [interactionMode]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current.x = e.clientX - rect.left;
    mouseRef.current.y = e.clientY - rect.top;
  }, []);

  const handleMouseUp = useCallback(() => {
    mouseRef.current.down = false;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.down = false;
    mouseRef.current.x = 0;
    mouseRef.current.y = 0;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-crosshair"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    />
  );
}
