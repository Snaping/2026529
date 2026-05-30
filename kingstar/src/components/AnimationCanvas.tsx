import { useEffect, useRef, useCallback } from 'react';
import { AnimationState, ControlState, Star } from '../types';
import { COLORS, ANIMATION_CONFIG } from '../data/constants';
import { generateStars, updateStarBrightness } from '../utils/astronomy';

interface AnimationCanvasProps {
  animationState: AnimationState;
  controlState: ControlState;
  width: number;
  height: number;
}

export const AnimationCanvas = ({
  animationState,
  controlState,
  width,
  height,
}: AnimationCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const frameCountRef = useRef(0);

  useEffect(() => {
    starsRef.current = generateStars(ANIMATION_CONFIG.starCount, width, height);
  }, [width, height]);

  const drawStars = useCallback((ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    frameCountRef.current++;
    const updatedStars = updateStarBrightness(starsRef.current, frameCountRef.current);
    
    updatedStars.forEach((star) => {
      const alpha = star.brightness;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
    });
  }, []);

  const drawSun = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    const coronaGradient = ctx.createRadialGradient(x, y, radius * 0.8, x, y, radius * 2);
    coronaGradient.addColorStop(0, 'rgba(255, 200, 100, 0.3)');
    coronaGradient.addColorStop(0.5, 'rgba(255, 150, 50, 0.1)');
    coronaGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = coronaGradient;
    ctx.fill();

    const sunGradient = ctx.createRadialGradient(
      x - radius * 0.3,
      y - radius * 0.3,
      0,
      x,
      y,
      radius
    );
    sunGradient.addColorStop(0, COLORS.sunCore);
    sunGradient.addColorStop(0.7, COLORS.sun);
    sunGradient.addColorStop(1, COLORS.sunCorona);
    
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = sunGradient;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  const drawOrbit = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.orbit;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  const drawPlanet = useCallback((
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    color: string,
    hasRings: boolean = false
  ) => {
    const glowGradient = ctx.createRadialGradient(x, y, radius, x, y, radius * 2);
    glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = glowGradient;
    ctx.fill();

    const planetGradient = ctx.createRadialGradient(
      x - radius * 0.3,
      y - radius * 0.3,
      0,
      x,
      y,
      radius
    );
    planetGradient.addColorStop(0, color);
    planetGradient.addColorStop(1, adjustBrightness(color, -30));
    
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = planetGradient;
    ctx.fill();

    if (hasRings) {
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.8, radius * 0.4, 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(200, 180, 150, 0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, []);

  const drawTrajectory = useCallback((
    ctx: CanvasRenderingContext2D,
    points: { x: number; y: number }[],
    centerX: number,
    centerY: number,
    scale: number
  ) => {
    if (points.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(centerX + points[0].x * scale, centerY + points[0].y * scale);
    
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(centerX + points[i].x * scale, centerY + points[i].y * scale);
    }
    
    const gradient = ctx.createLinearGradient(
      centerX + points[0].x * scale,
      centerY + points[0].y * scale,
      centerX + points[points.length - 1].x * scale,
      centerY + points[points.length - 1].y * scale
    );
    gradient.addColorStop(0, 'rgba(79, 195, 247, 0)');
    gradient.addColorStop(0.5, COLORS.trajectory);
    gradient.addColorStop(1, COLORS.trajectory);
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (points.length > 0) {
      const lastPoint = points[points.length - 1];
      const glowGradient = ctx.createRadialGradient(
        centerX + lastPoint.x * scale,
        centerY + lastPoint.y * scale,
        0,
        centerX + lastPoint.x * scale,
        centerY + lastPoint.y * scale,
        10
      );
      glowGradient.addColorStop(0, COLORS.trajectory);
      glowGradient.addColorStop(1, 'rgba(79, 195, 247, 0)');
      ctx.beginPath();
      ctx.arc(centerX + lastPoint.x * scale, centerY + lastPoint.y * scale, 10, 0, Math.PI * 2);
      ctx.fillStyle = glowGradient;
      ctx.fill();
    }
  }, []);

  const drawShadow = useCallback((
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number
  ) => {
    const shadowGradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
    shadowGradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.7)');
    shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = shadowGradient;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fill();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const scale = controlState.viewScale;

    ctx.fillStyle = COLORS.space;
    ctx.fillRect(0, 0, width, height);

    drawStars(ctx, centerX, centerY);

    if (controlState.showOrbits) {
      drawOrbit(ctx, centerX, centerY, animationState.venus.orbitRadius * scale);
      drawOrbit(ctx, centerX, centerY, animationState.earth.orbitRadius * scale);
    }

    drawSun(ctx, centerX, centerY, animationState.sun.radius * scale);

    if (controlState.showTrajectory && animationState.trajectoryPoints.length > 0) {
      drawTrajectory(ctx, animationState.trajectoryPoints, centerX, centerY, scale);
    }

    if (animationState.transit.isTransiting) {
      const shadowX = centerX + animationState.transit.shadowX * scale;
      const shadowY = centerY + animationState.transit.shadowY * scale;
      drawShadow(ctx, shadowX, shadowY, animationState.transit.shadowSize * scale);
    }

    const venusX = centerX + animationState.venus.x * scale;
    const venusY = centerY + animationState.venus.y * scale * 0.3;
    drawPlanet(ctx, venusX, venusY, animationState.venus.radius * scale, COLORS.venus);

    ctx.font = '12px Roboto';
    ctx.fillStyle = COLORS.textSecondary;
    ctx.fillText('金星', venusX + 10, venusY - 10);

    const earthX = centerX + animationState.earth.x * scale;
    const earthY = centerY + animationState.earth.y * scale * 0.3;
    drawPlanet(ctx, earthX, earthY, animationState.earth.radius * scale, COLORS.earth);

    ctx.fillStyle = COLORS.textSecondary;
    ctx.fillText('地球', earthX + 10, earthY - 10);

    if (animationState.transit.isTransiting) {
      const indicatorGradient = ctx.createLinearGradient(20, 20, 180, 20);
      indicatorGradient.addColorStop(0, 'rgba(52, 211, 153, 0.2)');
      indicatorGradient.addColorStop(1, 'rgba(52, 211, 153, 0.05)');
      ctx.fillStyle = indicatorGradient;
      ctx.fillRect(20, 20, 160, 40);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(20, 20, 160, 40);
      
      ctx.font = 'bold 14px Orbitron';
      ctx.fillStyle = '#34d399';
      ctx.fillText('✦ 金星凌日中', 35, 45);
    }
  }, [animationState, controlState, width, height, drawStars, drawSun, drawOrbit, drawPlanet, drawTrajectory, drawShadow]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-lg"
      style={{ background: COLORS.space }}
    />
  );
};

function adjustBrightness(color: string, amount: number): string {
  const hex = color.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
