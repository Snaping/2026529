import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import { usePhotosynthesisStore } from '../../store/usePhotosynthesisStore';
import { useParticleAnimation } from '../../hooks/useParticleAnimation';
import { drawParticle } from '../../utils/particleUtils';
import type { Particle } from '../../types/photosynthesis';

interface ParticleSystemProps {
  width: number;
  height: number;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderFrameRef = useRef<number>();
  const timeRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const showLabelsRef = useRef<boolean>(true);
  const widthRef = useRef(width);
  const heightRef = useRef(height);
  const getTimeRef = useRef<() => number>(() => 0);

  const {
    animation,
    particles,
    updateParticles,
    addParticle,
    removeParticle,
    updateLevels,
    showLabels,
  } = usePhotosynthesisStore();

  const animationRef = useRef(animation);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  useEffect(() => {
    animationRef.current = animation;
  }, [animation]);

  useEffect(() => {
    particlesRef.current = particles;
  }, [particles]);

  useEffect(() => {
    widthRef.current = width;
    heightRef.current = height;
  }, [width, height]);

  const bounds = useMemo(() => {
    const centerX = width / 2;
    const centerY = height / 2;
    return {
      width,
      height,
      leafCenter: { x: centerX, y: centerY },
      chloroplastCenter: { x: centerX, y: centerY + 20 },
      thylakoidCenter: { x: centerX - 60, y: centerY + 10 },
      stromaCenter: { x: centerX + 60, y: centerY + 30 },
    };
  }, [width, height]);

  const handleParticleCreated = useCallback(
    (particle: Particle) => {
      addParticle(particle);
    },
    [addParticle]
  );

  const handleParticleRemoved = useCallback(
    (id: string) => {
      removeParticle(id);
    },
    [removeParticle]
  );

  const handleParticlesUpdated = useCallback(
    (newParticles: Particle[]) => {
      updateParticles(newParticles);
    },
    [updateParticles]
  );

  const handleOxygenProduced = useCallback(
    (amount: number) => {
      const currentOxygen = animationRef.current.oxygenLevel;
      updateLevels({ oxygenLevel: Math.min(25, currentOxygen + amount * 0.1) });
    },
    [updateLevels]
  );

  const handleGlucoseProduced = useCallback(
    (amount: number) => {
      const currentGlucose = animationRef.current.glucoseLevel;
      updateLevels({ glucoseLevel: Math.min(100, currentGlucose + amount) });
    },
    [updateLevels]
  );

  const handleATPProduced = useCallback(
    (amount: number) => {
      const currentATP = animationRef.current.atpLevel;
      updateLevels({ atpLevel: Math.min(100, currentATP + amount) });
    },
    [updateLevels]
  );

  const handleCO2Consumed = useCallback(
    (amount: number) => {
      const currentCO2 = animationRef.current.co2Level;
      updateLevels({ co2Level: Math.max(0.02, currentCO2 - amount * 0.001) });
    },
    [updateLevels]
  );

  const { getTime } = useParticleAnimation({
    bounds,
    isPlaying: animation.isPlaying,
    speed: animation.speed,
    timeOfDay: animation.timeOfDay,
    currentStage: animation.currentStage,
    onParticleCreated: handleParticleCreated,
    onParticleRemoved: handleParticleRemoved,
    onParticlesUpdated: handleParticlesUpdated,
    onOxygenProduced: handleOxygenProduced,
    onGlucoseProduced: handleGlucoseProduced,
    onATPProduced: handleATPProduced,
    onCO2Consumed: handleCO2Consumed,
  });

  useEffect(() => {
    getTimeRef.current = getTime;
  }, [getTime]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    timeRef.current = getTimeRef.current();
    const currentWidth = widthRef.current;
    const currentHeight = heightRef.current;
    const currentParticles = particlesRef.current;
    const currentShowLabels = showLabelsRef.current;

    ctx.clearRect(0, 0, currentWidth, currentHeight);

    for (const particle of currentParticles) {
      drawParticle(ctx, particle, currentShowLabels, timeRef.current);
    }

    renderFrameRef.current = requestAnimationFrame(render);
  }, []);

  useEffect(() => {
    renderFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (renderFrameRef.current) {
        cancelAnimationFrame(renderFrameRef.current);
        renderFrameRef.current = undefined;
      }
    };
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 10 }}
    />
  );
};
