import { useRef, useCallback, useEffect } from 'react';
import type { FluidParams, Particle } from '@/types';

interface UseFluidSimulationOptions {
  width?: number;
  height?: number;
  particleCount?: number;
  interactive?: boolean;
}

export function useFluidSimulation(options: UseFluidSimulationOptions = {}) {
  const { width = 800, height = 400, particleCount = 200, interactive = true } = options;
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const animationFrameRef = useRef<number>();
  const paramsRef = useRef<FluidParams>({
    viscosity: 0.02,
    velocity: 5,
    density: 1,
    reynolds: 1000
  });

  const initParticles = useCallback(() => {
    const particles: Particle[] = [];
    const colors = ['#64ffda', '#00ff88', '#9d4edd', '#ff6b35', '#e6f1ff'];
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: Math.random() * 100,
        maxLife: 100 + Math.random() * 100,
        size: 1 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    particlesRef.current = particles;
  }, [width, height, particleCount]);

  const getFlowVelocity = useCallback((x: number, y: number, t: number): [number, number] => {
    const params = paramsRef.current;
    const scale = 0.005;
    
    let vx = 0, vy = 0;
    
    const noise1 = Math.sin(x * scale + t * 0.001) * Math.cos(y * scale);
    const noise2 = Math.cos(x * scale * 0.7) * Math.sin(y * scale * 0.7 + t * 0.0015);
    const noise3 = Math.sin(x * scale * 1.3 + t * 0.0008) * Math.cos(y * scale * 1.3);
    
    const reynoldsFactor = Math.min(params.reynolds / 1000, 5);
    
    vx = (noise1 + noise2 * 0.5 + noise3 * 0.3) * params.velocity * reynoldsFactor;
    vy = (noise2 - noise1 * 0.5 + noise3 * 0.2) * params.velocity * reynoldsFactor;
    
    if (mouseRef.current.active && interactive) {
      const dx = mouseRef.current.x - x;
      const dy = mouseRef.current.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 100) {
        const force = (100 - dist) / 100 * 2;
        vx += (dx / dist) * force;
        vy += (dy / dist) * force;
      }
    }
    
    const viscosity = 1 - params.viscosity;
    return [vx * viscosity, vy * viscosity];
  }, [interactive]);

  const updateParticles = useCallback((t: number) => {
    const particles = particlesRef.current;
    const params = paramsRef.current;
    
    particles.forEach(p => {
      const [fx, fy] = getFlowVelocity(p.x, p.y, t);
      
      p.vx += fx * 0.1;
      p.vy += fy * 0.1;
      
      const maxSpeed = params.velocity * 3;
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > maxSpeed) {
        p.vx = (p.vx / speed) * maxSpeed;
        p.vy = (p.vy / speed) * maxSpeed;
      }
      
      p.x += p.vx;
      p.y += p.vy;
      
      p.vx *= 0.98;
      p.vy *= 0.98;
      
      p.life++;
      if (p.life > p.maxLife) {
        p.x = Math.random() * width;
        p.y = Math.random() * height;
        p.vx = (Math.random() - 0.5) * 2;
        p.vy = (Math.random() - 0.5) * 2;
        p.life = 0;
      }
      
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;
    });
  }, [width, height, getFlowVelocity]);

  const render = useCallback((ctx: CanvasRenderingContext2D, t: number) => {
    ctx.fillStyle = 'rgba(10, 25, 47, 0.1)';
    ctx.fillRect(0, 0, width, height);
    
    const particles = particlesRef.current;
    
    particles.forEach((p, i) => {
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI);
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
      ctx.fill();
      
      if (i % 5 === 0) {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 5);
        gradient.addColorStop(0, p.color + '40');
        gradient.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 5, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    });
    
    if (mouseRef.current.active && interactive) {
      ctx.beginPath();
      ctx.arc(mouseRef.current.x, mouseRef.current.y, 100, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(100, 255, 218, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      const gradient = ctx.createRadialGradient(
        mouseRef.current.x, mouseRef.current.y, 0,
        mouseRef.current.x, mouseRef.current.y, 100
      );
      gradient.addColorStop(0, 'rgba(100, 255, 218, 0.2)');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }, [width, height, interactive]);

  const animate = useCallback((t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    updateParticles(t);
    render(ctx, t);
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [updateParticles, render]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) * (width / rect.width);
    mouseRef.current.y = (e.clientY - rect.top) * (height / rect.height);
  }, [width, height]);

  const handleMouseEnter = useCallback(() => {
    mouseRef.current.active = true;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.active = false;
  }, []);

  const setParams = useCallback((newParams: Partial<FluidParams>) => {
    paramsRef.current = { ...paramsRef.current, ...newParams };
  }, []);

  useEffect(() => {
    initParticles();
    animationFrameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initParticles, animate]);

  return {
    canvasRef,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    setParams,
    params: paramsRef.current
  };
}
