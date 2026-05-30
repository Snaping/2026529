import { useEffect, useRef, useCallback } from 'react';
import { drawStar, clearCanvas, drawText, drawWaveform } from '../../utils/canvas/renderer';
import { calculateEinsteinRadius, calculateDeflectionAngle, simulateGravitationalLensing } from '../../utils/astronomy/relativity';
import { useCanvas } from '../../hooks/useCanvas';
import type { GravitationalLensAnimationProps } from '../../types/components';

interface BackgroundGalaxy {
  x: number;
  y: number;
  size: number;
  brightness: number;
  color: string;
  shape: 'elliptical' | 'spiral';
  arms: number;
}

export default function GravitationalLensAnimation({
  lensMass = 1e12,
  sourceDistance = 2e9,
  lensDistance = 1e9,
  showEinsteinRing = true,
  showLightPaths = true,
  isPlaying = true,
  className = ''
}: GravitationalLensAnimationProps) {
  const { canvasRef, getContext, handleResize } = useCanvas({
    responsive: true,
    onResize: () => {}
  });
  
  const timeRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const backgroundGalaxiesRef = useRef<BackgroundGalaxy[]>([]);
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

  const initBackgroundGalaxies = useCallback((width: number, height: number) => {
    const galaxies: BackgroundGalaxy[] = [];
    const centerX = width / 2;
    const centerY = height / 2;
    
    for (let i = 0; i < 15; i++) {
      let x, y;
      do {
        x = Math.random() * width;
        y = Math.random() * height;
      } while (Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2) < height * 0.2);
      
      const colors = ['#ff9966', '#66b3ff', '#99ff99', '#ffcc99', '#cc99ff', '#ff99cc'];
      galaxies.push({
        x,
        y,
        size: Math.random() * 15 + 8,
        brightness: Math.random() * 0.5 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() > 0.5 ? 'spiral' : 'elliptical',
        arms: Math.floor(Math.random() * 3) + 2
      });
    }
    
    backgroundGalaxiesRef.current = galaxies;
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

  const renderGalaxy = useCallback((
    ctx: CanvasRenderingContext2D,
    galaxy: BackgroundGalaxy,
    time: number
  ) => {
    const { x, y, size, brightness, color, shape, arms } = galaxy;
    
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, `${color}ff`);
    gradient.addColorStop(0.5, `${color}80`);
    gradient.addColorStop(1, `${color}00`);
    
    ctx.save();
    ctx.globalAlpha = brightness;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.7, time * 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    if (shape === 'spiral') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = brightness * 0.6;
      
      for (let arm = 0; arm < arms; arm++) {
        const armAngle = (arm / arms) * Math.PI * 2 + time * 0.2;
        ctx.beginPath();
        
        for (let t = 0; t < 3; t += 0.1) {
          const r = t * size * 0.3;
          const theta = armAngle + t * 2;
          const px = x + Math.cos(theta) * r;
          const py = y + Math.sin(theta) * r * 0.7;
          
          if (t === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      }
    }
    
    ctx.restore();
  }, []);

  const render = useCallback(() => {
    const context = getContext();
    if (!context) return;

    const { ctx, width, height } = context;
    clearCanvas(ctx, width, height);

    if (backgroundStarsRef.current.length === 0) {
      initBackgroundStars(width, height);
    }
    
    if (backgroundGalaxiesRef.current.length === 0) {
      initBackgroundGalaxies(width, height);
    }

    const time = timeRef.current;
    const centerX = width / 2;
    const centerY = height / 2;
    const minDim = Math.min(width, height);

    backgroundStarsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      drawStar(ctx, star.x, star.y, star.size, star.brightness * twinkle, '#e8ecff');
    });

    const einsteinRadius = calculateEinsteinRadius(lensMass, sourceDistance, lensDistance);
    const displayEinsteinRadius = minDim * 0.15 + einsteinRadius * 0.0001;

    const sourceAngle = time * 0.3;
    const sourceDistancePx = minDim * 0.2 * (0.5 + Math.sin(time * 0.2) * 0.5);
    const sourceX = centerX + Math.cos(sourceAngle) * sourceDistancePx;
    const sourceY = centerY + Math.sin(sourceAngle) * sourceDistancePx;

    const lensingData = simulateGravitationalLensing(
      sourceX, sourceY,
      centerX, centerY,
      lensMass
    );

    backgroundGalaxiesRef.current.forEach((galaxy) => {
      const dx = galaxy.x - centerX;
      const dy = galaxy.y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > displayEinsteinRadius * 0.5) {
        renderGalaxy(ctx, galaxy, time);
      }
    });

    const sourceGradient = ctx.createRadialGradient(
      sourceX, sourceY, 0,
      sourceX, sourceY, 25
    );
    sourceGradient.addColorStop(0, '#fff7e6');
    sourceGradient.addColorStop(0.3, '#ffd700');
    sourceGradient.addColorStop(0.6, '#ff8c00');
    sourceGradient.addColorStop(1, 'rgba(255, 140, 0, 0)');
    
    ctx.save();
    ctx.fillStyle = sourceGradient;
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    ctx.save();
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    drawText(ctx, '光源星系', sourceX, sourceY + 40, '#ffd700', 11, 'center');

    const lensRadius = minDim * 0.05;
    const lensGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, lensRadius * 3
    );
    lensGradient.addColorStop(0, '#1a1435');
    lensGradient.addColorStop(0.5, '#4a3f8a');
    lensGradient.addColorStop(0.8, '#6b5bb3');
    lensGradient.addColorStop(1, 'rgba(107, 91, 179, 0)');
    
    ctx.save();
    ctx.fillStyle = lensGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, lensRadius * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    ctx.save();
    ctx.fillStyle = '#4a3f8a';
    ctx.shadowColor = '#6b5bb3';
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.arc(centerX, centerY, lensRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    drawText(ctx, '透镜星系团', centerX, centerY + lensRadius + 25, '#6b5bb3', 11, 'center');

    if (showEinsteinRing) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, displayEinsteinRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      
      const ringAngle = sourceAngle + Math.PI;
      const labelX = centerX + Math.cos(ringAngle) * (displayEinsteinRadius + 30);
      const labelY = centerY + Math.sin(ringAngle) * (displayEinsteinRadius + 30);
      
      drawText(ctx, '爱因斯坦环', labelX, labelY, '#ffd700', 11, 'center');
    }

    if (showLightPaths) {
      const numPaths = 20;
      for (let i = 0; i < numPaths; i++) {
        const pathAngle = (i / numPaths) * Math.PI * 2 + time * 0.1;
        
        ctx.save();
        ctx.strokeStyle = `rgba(0, 212, 255, ${0.2 + Math.sin(time * 2 + i) * 0.1})`;
        ctx.lineWidth = 1;
        
        const startX = sourceX;
        const startY = sourceY;
        
        const midDist = minDim * 0.1;
        const midAngle = Math.atan2(centerY - sourceY, centerX - sourceX);
        const deflection = calculateDeflectionAngle(lensMass, midDist * 1e20) * 1e6;
        
        const midX = centerX + Math.cos(midAngle + deflection * 0.1) * midDist * 0.5;
        const midY = centerY + Math.sin(midAngle + deflection * 0.1) * midDist * 0.5;
        
        const endAngle = Math.atan2(centerY - midY, centerX - midX) + deflection * 0.2;
        const endX = centerX + Math.cos(endAngle) * displayEinsteinRadius;
        const endY = centerY + Math.sin(endAngle) * displayEinsteinRadius;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
        ctx.restore();
      }
    }

    const arcIntensity = lensingData.intensity || 0.5;
    const numArcs = 4;
    
    for (let i = 0; i < numArcs; i++) {
      const baseAngle = (i / numArcs) * Math.PI * 2 + sourceAngle * 0.5;
      const arcLength = Math.PI * 0.4 + Math.sin(time + i) * 0.2;
      
      const arcGradient = ctx.createRadialGradient(
        centerX, centerY, displayEinsteinRadius * 0.8,
        centerX, centerY, displayEinsteinRadius * 1.2
      );
      arcGradient.addColorStop(0, 'rgba(255, 215, 0, 0)');
      arcGradient.addColorStop(0.5, `rgba(255, 215, 0, ${arcIntensity * 0.8})`);
      arcGradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      
      ctx.save();
      ctx.strokeStyle = arcGradient;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      
      ctx.beginPath();
      ctx.arc(
        centerX, centerY,
        displayEinsteinRadius * (1 + Math.sin(time * 2 + i) * 0.05),
        baseAngle - arcLength / 2,
        baseAngle + arcLength / 2
      );
      ctx.stroke();
      ctx.restore();

      const arcCenterAngle = baseAngle;
      const labelX = centerX + Math.cos(arcCenterAngle) * (displayEinsteinRadius * 1.3);
      const labelY = centerY + Math.sin(arcCenterAngle) * (displayEinsteinRadius * 1.3);
      
      if (i === 0) {
        drawText(ctx, '引力透镜弧', labelX, labelY, '#ffd700', 10, 'center');
      }
    }

    drawText(
      ctx,
      `爱因斯坦半径: ${einsteinRadius.toExponential(2)} 弧度`,
      width / 2,
      30,
      '#e8ecff',
      14,
      'center'
    );

    const infoY = height - 60;
    const infoWidth = width * 0.8;
    const infoX = (width - infoWidth) / 2;
    
    ctx.save();
    ctx.fillStyle = 'rgba(26, 20, 53, 0.8)';
    ctx.beginPath();
    ctx.roundRect(infoX, infoY, infoWidth, 45, 10);
    ctx.fill();
    ctx.restore();
    
    drawText(
      ctx,
      `透镜质量: ${lensMass.toExponential(2)} M☉ | 光源距离: ${sourceDistance.toExponential(2)} 光年 | 透镜距离: ${lensDistance.toExponential(2)} 光年`,
      width / 2,
      infoY + 28,
      '#e8ecff',
      12,
      'center'
    );
  }, [lensMass, sourceDistance, lensDistance, showEinsteinRing, showLightPaths, getContext, initBackgroundStars, initBackgroundGalaxies, renderGalaxy]);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }

      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (isPlayingRef.current) {
        timeRef.current += deltaTime;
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
