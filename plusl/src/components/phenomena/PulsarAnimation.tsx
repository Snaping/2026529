import { useEffect, useRef, useCallback } from 'react';
import { drawStar, clearCanvas } from '../../utils/canvas/renderer';
import { useCanvas } from '../../hooks/useCanvas';
import type { PulsarAnimationProps } from '../../types/components';

interface SignalBeam {
  angle: number;
  active: boolean;
  width: number;
  intensity: number;
}

export default function PulsarAnimation({
  period = 1.0,
  pulseWidth = 0.1,
  beamAngle = 10,
  isPlaying = true,
  onPulse,
  className = ''
}: PulsarAnimationProps) {
  const { canvasRef, getContext, handleResize } = useCanvas({
    responsive: true,
    onResize: () => {}
  });
  
  const timeRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const lastPulseTimeRef = useRef(-1);
  const beamsRef = useRef<SignalBeam[]>([]);
  const isPlayingRef = useRef(isPlaying);
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    intensity: number;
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

  const emitPulseParticles = useCallback((centerX: number, centerY: number, angle: number, intensity: number) => {
    const rad = (angle * Math.PI) / 180;
    const count = 20;
    
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.3;
      const speed = Math.random() * 3 + 2;
      
      particlesRef.current.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(rad + spread) * speed,
        vy: Math.sin(rad + spread) * speed,
        life: 1,
        maxLife: Math.random() * 0.5 + 0.5,
        intensity: intensity * (Math.random() * 0.5 + 0.5)
      });
    }
  }, []);

  const render = useCallback(() => {
    const context = getContext();
    if (!context) return;

    const { ctx, width, height } = context;
    clearCanvas(ctx, width, height);

    if (backgroundStarsRef.current.length === 0) {
      initBackgroundStars(width, height);
    }

    const time = timeRef.current;
    const centerX = width / 2;
    const centerY = height / 2;
    const minDim = Math.min(width, height);

    backgroundStarsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinklePhase) * 0.3 + 0.7;
      drawStar(ctx, star.x, star.y, star.size, star.brightness * twinkle, '#e8ecff');
    });

    particlesRef.current = particlesRef.current.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1 / (60 * p.maxLife);
      
      if (p.life <= 0) return false;
      
      const alpha = p.life * p.intensity;
      const size = 2 * p.life;
      
      ctx.save();
      ctx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
      ctx.shadowColor = '#00d4ff';
      ctx.shadowBlur = 10 * alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      return true;
    });

    const pulsarRadius = minDim * 0.08;
    const rotationSpeed = (2 * Math.PI) / period;
    const rotationAngle = time * rotationSpeed;

    const beams = beamsRef.current;
    if (beams.length === 0) {
      beamsRef.current = [
        { angle: 0, active: false, width: beamAngle, intensity: 0 },
        { angle: 180, active: false, width: beamAngle, intensity: 0 }
      ];
    }

    const pulsePhase = (time % period) / period;
    const isPulsePhase = pulsePhase < pulseWidth;
    const pulseIntensity = isPulsePhase
      ? Math.sin((pulsePhase / pulseWidth) * Math.PI)
      : 0;

    if (isPulsePhase && Math.floor(time / period) > lastPulseTimeRef.current) {
      lastPulseTimeRef.current = Math.floor(time / period);
      onPulse?.(lastPulseTimeRef.current);
      
      emitPulseParticles(centerX, centerY, rotationAngle * 180 / Math.PI, pulseIntensity);
      emitPulseParticles(centerX, centerY, rotationAngle * 180 / Math.PI + 180, pulseIntensity);
    }

    beams.forEach((beam) => {
      const beamRad = ((beam.angle + rotationAngle * 180 / Math.PI) * Math.PI) / 180;
      const beamWidthRad = (beam.width * Math.PI) / 180;
      
      const gradient = ctx.createRadialGradient(
        centerX, centerY, pulsarRadius,
        centerX, centerY, minDim * 0.6
      );
      
      const alpha = pulseIntensity * 0.6;
      gradient.addColorStop(0, `rgba(0, 212, 255, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(0, 212, 255, ${alpha * 0.5})`);
      gradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
      
      ctx.save();
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(
        centerX, centerY, minDim * 0.6,
        beamRad - beamWidthRad / 2,
        beamRad + beamWidthRad / 2
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (pulseIntensity > 0.3) {
        ctx.save();
        ctx.strokeStyle = `rgba(0, 212, 255, ${pulseIntensity * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(
          centerX + Math.cos(beamRad - beamWidthRad / 2) * pulsarRadius,
          centerY + Math.sin(beamRad - beamWidthRad / 2) * pulsarRadius
        );
        ctx.lineTo(
          centerX + Math.cos(beamRad - beamWidthRad / 2) * minDim * 0.6,
          centerY + Math.sin(beamRad - beamWidthRad / 2) * minDim * 0.6
        );
        ctx.moveTo(
          centerX + Math.cos(beamRad + beamWidthRad / 2) * pulsarRadius,
          centerY + Math.sin(beamRad + beamWidthRad / 2) * pulsarRadius
        );
        ctx.lineTo(
          centerX + Math.cos(beamRad + beamWidthRad / 2) * minDim * 0.6,
          centerY + Math.sin(beamRad + beamWidthRad / 2) * minDim * 0.6
        );
        ctx.stroke();
        ctx.restore();
      }
    });

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationAngle);
    
    const equatorGradient = ctx.createLinearGradient(-pulsarRadius, 0, pulsarRadius, 0);
    equatorGradient.addColorStop(0, '#1a1435');
    equatorGradient.addColorStop(0.3, '#4a3f8a');
    equatorGradient.addColorStop(0.5, '#6b5bb3');
    equatorGradient.addColorStop(0.7, '#4a3f8a');
    equatorGradient.addColorStop(1, '#1a1435');
    
    ctx.fillStyle = equatorGradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, pulsarRadius, pulsarRadius * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    
    const poleGradient = ctx.createRadialGradient(0, -pulsarRadius * 0.3, 0, 0, -pulsarRadius * 0.3, pulsarRadius * 0.5);
    poleGradient.addColorStop(0, `rgba(255, 215, 0, ${0.8 + pulseIntensity * 0.2})`);
    poleGradient.addColorStop(0.5, `rgba(255, 107, 53, ${0.6 + pulseIntensity * 0.2})`);
    poleGradient.addColorStop(1, 'rgba(255, 107, 53, 0)');
    
    ctx.fillStyle = poleGradient;
    ctx.beginPath();
    ctx.arc(0, -pulsarRadius * 0.3, pulsarRadius * 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    const southPoleGradient = ctx.createRadialGradient(0, pulsarRadius * 0.3, 0, 0, pulsarRadius * 0.3, pulsarRadius * 0.5);
    southPoleGradient.addColorStop(0, `rgba(255, 215, 0, ${0.8 + pulseIntensity * 0.2})`);
    southPoleGradient.addColorStop(0.5, `rgba(255, 107, 53, ${0.6 + pulseIntensity * 0.2})`);
    southPoleGradient.addColorStop(1, 'rgba(255, 107, 53, 0)');
    
    ctx.fillStyle = southPoleGradient;
    ctx.beginPath();
    ctx.arc(0, pulsarRadius * 0.3, pulsarRadius * 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();

    if (pulseIntensity > 0) {
      ctx.save();
      const glowGradient = ctx.createRadialGradient(
        centerX, centerY, pulsarRadius * 0.5,
        centerX, centerY, pulsarRadius * 2
      );
      glowGradient.addColorStop(0, `rgba(255, 215, 0, ${pulseIntensity * 0.5})`);
      glowGradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulsarRadius * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const observerAngle = -Math.PI / 4;
    const observerDist = minDim * 0.4;
    const observerX = centerX + Math.cos(observerAngle) * observerDist;
    const observerY = centerY + Math.sin(observerAngle) * observerDist;
    
    ctx.save();
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(observerX, observerY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    ctx.save();
    ctx.fillStyle = '#e8ecff';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('观测者', observerX, observerY + 25);
    ctx.restore();

    const currentBeamAngle = rotationAngle * 180 / Math.PI;
    const observerAngleDeg = observerAngle * 180 / Math.PI;
    let angleDiff = Math.abs(((currentBeamAngle - observerAngleDeg + 540) % 360) - 180);
    
    const isBeamTowardsObserver = angleDiff < beamAngle / 2;
    
    if (isBeamTowardsObserver && pulseIntensity > 0) {
      const signalGradient = ctx.createLinearGradient(
        centerX, centerY, observerX, observerY
      );
      signalGradient.addColorStop(0, `rgba(0, 212, 255, ${pulseIntensity * 0.8})`);
      signalGradient.addColorStop(1, `rgba(0, 212, 255, 0)`);
      
      ctx.save();
      ctx.strokeStyle = signalGradient;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(observerX, observerY);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = `rgba(255, 215, 0, ${pulseIntensity})`;
      ctx.font = 'bold 14px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ 检测到脉冲信号!', width / 2, 30);
      ctx.restore();
    }
  }, [period, pulseWidth, beamAngle, onPulse, initBackgroundStars, emitPulseParticles, getContext]);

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
