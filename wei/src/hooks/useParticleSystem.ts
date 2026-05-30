import { useRef, useCallback, useEffect } from 'react';
import type { Particle, FlowField } from '@/types';

interface UseParticleSystemOptions {
  count?: number;
  colors?: string[];
  flowField: FlowField;
  width?: number;
  height?: number;
}

export function useParticleSystem(options: UseParticleSystemOptions) {
  const { count = 150, colors = ['#64ffda', '#00ff88'], flowField, width = 800, height = 400 } = options;
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>();
  const timeRef = useRef(0);

  const initParticles = useCallback(() => {
    const particles: Particle[] = [];
    
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        life: Math.random() * 200,
        maxLife: 200 + Math.random() * 200,
        size: 1 + Math.random() * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    particlesRef.current = particles;
  }, [count, colors, width, height]);

  const update = useCallback(() => {
    timeRef.current++;
    const t = timeRef.current;
    const particles = particlesRef.current;
    
    particles.forEach(p => {
      const [fx, fy] = flowField(p.x, p.y, t);
      
      p.vx += fx * 0.05;
      p.vy += fy * 0.05;
      
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 3) {
        p.vx = (p.vx / speed) * 3;
        p.vy = (p.vy / speed) * 3;
      }
      
      p.x += p.vx;
      p.y += p.vy;
      
      p.vx *= 0.95;
      p.vy *= 0.95;
      
      p.life++;
      
      if (p.life > p.maxLife || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
        p.x = Math.random() * width;
        p.y = Math.random() * height;
        p.vx = 0;
        p.vy = 0;
        p.life = 0;
      }
    });
  }, [flowField, width, height]);

  const render = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = 'rgba(10, 25, 47, 0.05)';
    ctx.fillRect(0, 0, width, height);
    
    const particles = particlesRef.current;
    
    particles.forEach(p => {
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI);
      
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 3, p.y - p.vy * 3);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = p.color + Math.floor(alpha * 200).toString(16).padStart(2, '0');
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.floor(alpha * 150).toString(16).padStart(2, '0');
      ctx.fill();
    });
  }, [width, height]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    update();
    render(ctx);
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [update, render]);

  const reset = useCallback(() => {
    timeRef.current = 0;
    initParticles();
  }, [initParticles]);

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
    reset
  };
}
