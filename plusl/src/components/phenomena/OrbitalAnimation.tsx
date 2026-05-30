import { useEffect, useRef, useCallback } from 'react';
import { drawStar, clearCanvas, drawText } from '../../utils/canvas/renderer';
import { calculateOrbitalPosition, solveKeplerEquation } from '../../utils/astronomy/orbital';
import { useCanvas } from '../../hooks/useCanvas';
import type { OrbitalAnimationProps } from '../../types/components';

interface Planet {
  name: string;
  color: string;
  radius: number;
  orbitRadius: number;
  orbitalPeriod: number;
  eccentricity: number;
  angle: number;
  trail: Array<{ x: number; y: number; age: number }>;
}

export default function OrbitalAnimation({
  showOrbits = true,
  showTrails = true,
  showLabels = true,
  isPlaying = true,
  speed = 1,
  className = ''
}: OrbitalAnimationProps) {
  const { canvasRef, getContext, handleResize } = useCanvas({
    responsive: true,
    onResize: () => {}
  });
  
  const timeRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const planetsRef = useRef<Planet[]>([]);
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

  const initPlanets = useCallback((width: number, height: number) => {
    const minDim = Math.min(width, height);
    const centerX = width / 2;
    const centerY = height / 2;
    
    const planets: Planet[] = [
      {
        name: '水星',
        color: '#b5b5b5',
        radius: 4,
        orbitRadius: minDim * 0.12,
        orbitalPeriod: 0.24,
        eccentricity: 0.205,
        angle: 0,
        trail: []
      },
      {
        name: '金星',
        color: '#e6c87a',
        radius: 6,
        orbitRadius: minDim * 0.18,
        orbitalPeriod: 0.62,
        eccentricity: 0.007,
        angle: Math.PI / 3,
        trail: []
      },
      {
        name: '地球',
        color: '#4a9eff',
        radius: 7,
        orbitRadius: minDim * 0.26,
        orbitalPeriod: 1.0,
        eccentricity: 0.017,
        angle: Math.PI / 2,
        trail: []
      },
      {
        name: '火星',
        color: '#ff6b35',
        radius: 5,
        orbitRadius: minDim * 0.34,
        orbitalPeriod: 1.88,
        eccentricity: 0.093,
        angle: Math.PI,
        trail: []
      },
      {
        name: '木星',
        color: '#d4a574',
        radius: 14,
        orbitRadius: minDim * 0.45,
        orbitalPeriod: 11.86,
        eccentricity: 0.049,
        angle: Math.PI * 1.5,
        trail: []
      }
    ];
    
    planetsRef.current = planets;
  }, []);

  const initBackgroundStars = useCallback((width: number, height: number) => {
    const stars: typeof backgroundStarsRef.current = [];
    const count = Math.floor((width * height) / 3000);
    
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
    
    if (planetsRef.current.length === 0) {
      initPlanets(width, height);
    }

    const time = timeRef.current;
    const centerX = width / 2;
    const centerY = height / 2;

    backgroundStarsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      drawStar(ctx, star.x, star.y, star.size, star.brightness * twinkle, '#e8ecff');
    });

    const sunRadius = Math.min(width, height) * 0.04;
    const sunGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, sunRadius * 2
    );
    sunGradient.addColorStop(0, '#fff7e6');
    sunGradient.addColorStop(0.3, '#ffd700');
    sunGradient.addColorStop(0.6, '#ff8c00');
    sunGradient.addColorStop(1, 'rgba(255, 140, 0, 0)');
    
    ctx.save();
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, sunRadius * 2, 0, Math.PI * 2);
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

    planetsRef.current.forEach((planet) => {
      const meanMotion = (2 * Math.PI) / planet.orbitalPeriod;
      const meanAnomaly = meanMotion * time + planet.angle;
      const eccentricAnomaly = solveKeplerEquation(meanAnomaly, planet.eccentricity);
      
      const pos = calculateOrbitalPosition(
        planet.orbitRadius,
        planet.eccentricity,
        eccentricAnomaly,
        centerX,
        centerY
      );

      if (showOrbits) {
        ctx.save();
        ctx.strokeStyle = `${planet.color}30`;
        ctx.lineWidth = 1;
        
        const a = planet.orbitRadius;
        const b = a * Math.sqrt(1 - planet.eccentricity * planet.eccentricity);
        const c = a * planet.eccentricity;
        
        ctx.beginPath();
        ctx.ellipse(centerX - c, centerY, a, b, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (showTrails) {
        planet.trail.push({ x: pos.x, y: pos.y, age: 0 });
        if (planet.trail.length > 100) {
          planet.trail.shift();
        }
        
        planet.trail.forEach((point, i) => {
          point.age += 0.01;
          const alpha = Math.max(0, 1 - point.age * 2);
          
          if (alpha > 0) {
            ctx.save();
            ctx.fillStyle = `${planet.color}${Math.floor(alpha * 80).toString(16).padStart(2, '0')}`;
            ctx.beginPath();
            ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });
      }

      if (showLabels) {
        ctx.save();
        ctx.fillStyle = planet.color;
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(planet.name, pos.x, pos.y - planet.radius - 8);
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = planet.color;
      ctx.shadowColor = planet.color;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, planet.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (planet.name === '地球') {
        const moonAngle = time * 2 * Math.PI * 12;
        const moonDist = planet.radius + 12;
        const moonX = pos.x + Math.cos(moonAngle) * moonDist;
        const moonY = pos.y + Math.sin(moonAngle) * moonDist;
        
        ctx.save();
        ctx.fillStyle = '#c0c0c0';
        ctx.shadowColor = '#c0c0c0';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        if (showLabels) {
          ctx.save();
          ctx.fillStyle = '#c0c0c0';
          ctx.font = '9px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('月球', moonX, moonY - 6);
          ctx.restore();
        }
      }

      if (planet.name === '木星') {
        ctx.save();
        ctx.strokeStyle = `${planet.color}60`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, planet.radius + 8, planet.radius + 3, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    drawText(
      ctx,
      `时间: ${time.toFixed(1)} 地球年`,
      width / 2,
      30,
      '#e8ecff',
      14,
      'center'
    );
  }, [showOrbits, showTrails, showLabels, getContext, initBackgroundStars, initPlanets]);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (isPlayingRef.current) {
        timeRef.current += deltaTime * speedRef.current * 0.5;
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
