import { useEffect, useRef, useCallback } from 'react';
import { drawStar, clearCanvas, drawText } from '../../utils/canvas/renderer';
import { useCanvas } from '../../hooks/useCanvas';
import type { EclipseAnimationProps } from '../../types/components';

export default function EclipseAnimation({
  isPlaying = true,
  speed = 1,
  className = ''
}: EclipseAnimationProps) {
  const { canvasRef, getContext, handleResize } = useCanvas({
    responsive: true,
    onResize: () => {}
  });
  
  const timeRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const coronaParticlesRef = useRef<Array<{
    angle: number;
    distance: number;
    speed: number;
    size: number;
    brightness: number;
  }>>([]);
  const backgroundStarsRef = useRef<Array<{
    x: number;
    y: number;
    size: number;
    brightness: number;
    twinkleSpeed: number;
    twinklePhase: number;
  }>>([]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const initCoronaParticles = useCallback(() => {
    const particles: typeof coronaParticlesRef.current = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        distance: 0.8 + Math.random() * 0.5,
        speed: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        brightness: Math.random() * 0.5 + 0.5
      });
    }
    coronaParticlesRef.current = particles;
  }, []);

  const initBackgroundStars = useCallback((width: number, height: number) => {
    const stars: typeof backgroundStarsRef.current = [];
    const count = Math.floor((width * height) / 2000);
    
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.5,
        brightness: Math.random() * 0.5 + 0.5,
        twinkleSpeed: Math.random() * 2 + 1,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
    
    backgroundStarsRef.current = stars;
  }, []);

  const render = useCallback(() => {
    const context = getContext();
    if (!context) return;

    const { ctx, width, height } = context;
    clearCanvas(ctx, width, height);

    if (backgroundStarsRef.current.length === 0) {
      initBackgroundStars(width, height);
    }
    
    if (coronaParticlesRef.current.length === 0) {
      initCoronaParticles();
    }

    const time = timeRef.current;
    const centerX = width / 2;
    const centerY = height / 2;
    const minDim = Math.min(width, height);
    const sunRadius = minDim * 0.12;
    const moonRadius = sunRadius * 0.98;

    const eclipsePhase = (Math.sin(time * 0.3) + 1) / 2;
    const moonOffsetX = (eclipsePhase - 0.5) * sunRadius * 3;
    const moonX = centerX + moonOffsetX;
    const moonY = centerY;

    const distance = Math.abs(moonOffsetX);
    const coverage = Math.max(0, 1 - distance / (sunRadius + moonRadius));
    const coronaIntensity = coverage * coverage;

    backgroundStarsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      const visibility = 0.3 + coronaIntensity * 0.7;
      drawStar(ctx, star.x, star.y, star.size, star.brightness * twinkle * visibility, '#e8ecff');
    });

    const sunGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, sunRadius * 1.5
    );
    sunGradient.addColorStop(0, '#fff7e6');
    sunGradient.addColorStop(0.3, '#ffd700');
    sunGradient.addColorStop(0.6, '#ff8c00');
    sunGradient.addColorStop(1, 'rgba(255, 140, 0, 0)');
    
    ctx.save();
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, sunRadius * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    ctx.save();
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.arc(centerX, centerY, sunRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (coronaIntensity > 0.1) {
      coronaParticlesRef.current.forEach((particle) => {
        particle.angle += particle.speed * 0.01;
        
        const x = centerX + Math.cos(particle.angle) * sunRadius * particle.distance;
        const y = centerY + Math.sin(particle.angle) * sunRadius * particle.distance;
        
        ctx.save();
        ctx.fillStyle = `rgba(255, 200, 100, ${particle.brightness * coronaIntensity * 0.8})`;
        ctx.shadowColor = '#ffc864';
        ctx.shadowBlur = 10 * coronaIntensity;
        ctx.beginPath();
        ctx.arc(x, y, particle.size * coronaIntensity, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.save();
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + time * 0.1;
        const length = sunRadius * (1.2 + coronaIntensity * 0.8);
        
        const rayGradient = ctx.createLinearGradient(
          centerX + Math.cos(angle) * sunRadius,
          centerY + Math.sin(angle) * sunRadius,
          centerX + Math.cos(angle) * length,
          centerY + Math.sin(angle) * length
        );
        rayGradient.addColorStop(0, `rgba(255, 200, 100, ${coronaIntensity * 0.6})`);
        rayGradient.addColorStop(1, 'rgba(255, 200, 100, 0)');
        
        ctx.strokeStyle = rayGradient;
        ctx.lineWidth = 3 * coronaIntensity;
        ctx.beginPath();
        ctx.moveTo(
          centerX + Math.cos(angle) * sunRadius,
          centerY + Math.sin(angle) * sunRadius
        );
        ctx.lineTo(
          centerX + Math.cos(angle) * length,
          centerY + Math.sin(angle) * length
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    const moonGradient = ctx.createRadialGradient(
      moonX - moonRadius * 0.3,
      moonY - moonRadius * 0.3,
      0,
      moonX,
      moonY,
      moonRadius
    );
    moonGradient.addColorStop(0, '#4a4a5a');
    moonGradient.addColorStop(0.5, '#2a2a3a');
    moonGradient.addColorStop(1, '#1a1a2a');
    
    ctx.save();
    ctx.fillStyle = moonGradient;
    ctx.shadowColor = '#000';
    ctx.shadowOffsetX = 5 * coronaIntensity;
    ctx.shadowOffsetY = 5 * coronaIntensity;
    ctx.shadowBlur = 20 * coronaIntensity;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const craterPositions = [
      { x: 0.2, y: -0.3, r: 0.15 },
      { x: -0.4, y: 0.2, r: 0.1 },
      { x: 0.1, y: 0.4, r: 0.12 },
      { x: -0.2, y: -0.1, r: 0.08 },
      { x: 0.3, y: 0.1, r: 0.06 }
    ];
    
    craterPositions.forEach((crater) => {
      const cx = moonX + crater.x * moonRadius;
      const cy = moonY + crater.y * moonRadius;
      const cr = crater.r * moonRadius;
      
      ctx.save();
      ctx.fillStyle = '#1a1a2a';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#3a3a4a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    if (coverage > 0.95) {
      const diamondSize = sunRadius * 0.1;
      const diamondX = moonX + (moonOffsetX > 0 ? -1 : 1) * moonRadius * 0.95;
      
      ctx.save();
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(diamondX, moonY, diamondSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawText(
        ctx,
        '✨ 贝利珠效应 ✨',
        width / 2,
        30,
        '#ffd700',
        16,
        'center'
      );
    }

    const phaseY = height - 80;
    const phaseWidth = width * 0.6;
    const phaseHeight = 8;
    const phaseX = (width - phaseWidth) / 2;
    
    ctx.save();
    ctx.fillStyle = '#2a3150';
    ctx.beginPath();
    ctx.roundRect(phaseX, phaseY, phaseWidth, phaseHeight, 4);
    ctx.fill();
    ctx.restore();
    
    ctx.save();
    ctx.fillStyle = '#00d4ff';
    ctx.beginPath();
    ctx.roundRect(phaseX, phaseY, phaseWidth * eclipsePhase, phaseHeight, 4);
    ctx.fill();
    ctx.restore();

    const phases = ['初亏', '食既', '食甚', '生光', '复圆'];
    phases.forEach((phase, i) => {
      const x = phaseX + (i / 4) * phaseWidth;
      
      ctx.save();
      ctx.fillStyle = i === Math.round(eclipsePhase * 4) ? '#ffd700' : '#6b7aa8';
      ctx.beginPath();
      ctx.arc(x, phaseY + phaseHeight / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      drawText(
        ctx,
        phase,
        x,
        phaseY + phaseHeight + 20,
        i === Math.round(eclipsePhase * 4) ? '#ffd700' : '#6b7aa8',
        11,
        'center'
      );
    });

    drawText(
      ctx,
      coverage > 0.99 ? '🌑 日全食' : coverage > 0.8 ? '🌒 日偏食' : coverage > 0 ? '🌓 日食进行中' : '☀️ 无日食',
      width / 2,
      60,
      coverage > 0.99 ? '#ffd700' : coverage > 0 ? '#ff8c00' : '#4a9eff',
      18,
      'center'
    );

    drawText(
      ctx,
      `遮挡率: ${(coverage * 100).toFixed(1)}%`,
      width / 2,
      height - 30,
      '#e8ecff',
      13,
      'center'
    );
  }, [getContext, initBackgroundStars, initCoronaParticles]);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (isPlayingRef.current) {
        timeRef.current += deltaTime * speedRef.current;
      }

      render();
      animationIdRef.current = requestAnimationFrame(animate);
    };

    animationIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    };
  }, [render]);

  return (
    <div className={`glass-card p-1 ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full rounded-xl"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
}
