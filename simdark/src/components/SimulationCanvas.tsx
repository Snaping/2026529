import { useRef, useEffect, useCallback } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import {
  computeForces,
  leapfrogKickDriftKick,
  leapfrogSecondKick,
  computeStatistics,
} from '../utils/physics';
import {
  renderBackground,
  renderParticles,
  generateStars,
  computeParticleDensity,
} from '../utils/renderer';
import type { Camera } from '../utils/renderer';
import type { Particle } from '../utils/physics';

export default function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<Camera>({ x: 0, y: 0, zoom: 1.5 });
  const dragRef = useRef<{ dragging: boolean; lastX: number; lastY: number }>({
    dragging: false,
    lastX: 0,
    lastY: 0,
  });
  const starsGeneratedRef = useRef(false);
  const animFrameRef = useRef<number>(0);

  const {
    particles,
    status,
    params,
    statistics,
    stepsPerFrame,
    setParticles,
    setStatistics,
    incrementTime,
    incrementFrame,
  } = useSimulationStore();

  const step = useCallback(() => {
    const pts = useSimulationStore.getState().particles;
    const p = useSimulationStore.getState().params;
    const copied: Particle[] = pts.map((pt) => ({ ...pt }));

    computeForces(copied, p.G, p.softening);
    leapfrogKickDriftKick(copied, p.dt);
    computeForces(copied, p.G, p.softening);
    leapfrogSecondKick(copied, p.dt);

    setParticles(copied);
    incrementTime(p.dt);
    incrementFrame();
  }, [setParticles, incrementTime, incrementFrame]);

  useEffect(() => {
    if (status !== 'running') return;

    let running = true;
    const loop = () => {
      if (!running) return;
      const currentStatus = useSimulationStore.getState().status;
      if (currentStatus !== 'running') return;

      for (let i = 0; i < stepsPerFrame; i++) {
        step();
      }

      const pts = useSimulationStore.getState().particles;
      const p = useSimulationStore.getState().params;
      const t = useSimulationStore.getState().simulationTime;

      if (useSimulationStore.getState().frameCount % 10 === 0) {
        const stats = computeStatistics(pts, p.G, p.softening, t, p.initialRadius * 0.15);
        setStatistics(stats);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [status, stepsPerFrame, step, setStatistics]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement('canvas');
      }
      offscreenRef.current.width = canvas.width;
      offscreenRef.current.height = canvas.height;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  useEffect(() => {
    if (!starsGeneratedRef.current) {
      generateStars(200, window.innerWidth, window.innerHeight);
      starsGeneratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    renderBackground(ctx, w, h);

    const cellSize = 15;
    const densityGrid = computeParticleDensity(particles, w * 2, h * 2, cellSize);
    const densityGridCols = Math.ceil((w * 2) / cellSize);

    renderParticles(
      ctx,
      particles,
      cameraRef.current,
      w,
      h,
      densityGrid,
      densityGridCols,
      cellSize
    );
  }, [particles, statistics, params.initialRadius]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    cameraRef.current.x -= dx / cameraRef.current.zoom;
    cameraRef.current.y -= dy / cameraRef.current.zoom;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current.dragging = false;
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    cameraRef.current.zoom = Math.max(0.2, Math.min(10, cameraRef.current.zoom * factor));
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    />
  );
}
