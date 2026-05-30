import { useRef, useCallback, useEffect } from 'react';
import type { Particle, ParticleType, TimeOfDay, ReactionStage } from '../types/photosynthesis';
import { createParticle, createPath, getRandomOffset, clamp } from '../utils/particleUtils';

interface SceneBounds {
  width: number;
  height: number;
  leafCenter: { x: number; y: number };
  chloroplastCenter: { x: number; y: number };
  thylakoidCenter: { x: number; y: number };
  stromaCenter: { x: number; y: number };
}

interface UseParticleAnimationOptions {
  bounds: SceneBounds;
  isPlaying: boolean;
  speed: number;
  timeOfDay: TimeOfDay;
  currentStage: ReactionStage;
  onParticleCreated: (particle: Particle) => void;
  onParticleRemoved: (id: string) => void;
  onParticlesUpdated: (particles: Particle[]) => void;
  onOxygenProduced: (amount: number) => void;
  onGlucoseProduced: (amount: number) => void;
  onATPProduced: (amount: number) => void;
  onCO2Consumed: (amount: number) => void;
}

export const useParticleAnimation = ({
  bounds,
  isPlaying,
  speed,
  timeOfDay,
  currentStage,
  onParticleCreated,
  onParticleRemoved,
  onParticlesUpdated,
  onOxygenProduced,
  onGlucoseProduced,
  onATPProduced,
  onCO2Consumed,
}: UseParticleAnimationOptions) => {
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>();
  const lastSpawnTimeRef = useRef<Record<string, number>>({});
  const timeRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const timeOfDayRef = useRef(timeOfDay);
  const currentStageRef = useRef(currentStage);
  const boundsRef = useRef(bounds);
  const callbacksRef = useRef({
    onParticleCreated,
    onParticleRemoved,
    onParticlesUpdated,
    onOxygenProduced,
    onGlucoseProduced,
    onATPProduced,
    onCO2Consumed,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    timeOfDayRef.current = timeOfDay;
  }, [timeOfDay]);

  useEffect(() => {
    currentStageRef.current = currentStage;
  }, [currentStage]);

  useEffect(() => {
    boundsRef.current = bounds;
  }, [bounds]);

  useEffect(() => {
    callbacksRef.current = {
      onParticleCreated,
      onParticleRemoved,
      onParticlesUpdated,
      onOxygenProduced,
      onGlucoseProduced,
      onATPProduced,
      onCO2Consumed,
    };
  }, [onParticleCreated, onParticleRemoved, onParticlesUpdated, onOxygenProduced, onGlucoseProduced, onATPProduced, onCO2Consumed]);

  const spawnLightReactionParticles = useCallback(() => {
    const now = Date.now();
    const currentSpeed = speedRef.current;
    const spawnInterval = 800 / currentSpeed;
    const currentBounds = boundsRef.current;
    const { onParticleCreated: createCallback } = callbacksRef.current;

    if (currentStageRef.current === 'dark' || timeOfDayRef.current === 'night') return;

    if (!lastSpawnTimeRef.current.h2o || now - lastSpawnTimeRef.current.h2o > spawnInterval) {
      const startX = currentBounds.width * 0.1 + getRandomOffset(30);
      const startY = currentBounds.height * 0.7 + getRandomOffset(40);
      const path = createPath([
        { x: startX, y: startY },
        { x: currentBounds.width * 0.3, y: currentBounds.height * 0.55 },
        { x: currentBounds.thylakoidCenter.x + getRandomOffset(20), y: currentBounds.thylakoidCenter.y + getRandomOffset(10) },
      ]);
      const h2o = createParticle('h2o', startX, startY, path, 400);
      particlesRef.current.push(h2o);
      createCallback(h2o);
      lastSpawnTimeRef.current.h2o = now;
    }

    if (!lastSpawnTimeRef.current.sunlight || now - lastSpawnTimeRef.current.sunlight > spawnInterval * 0.7) {
      const startX = currentBounds.width * 0.85 + getRandomOffset(40);
      const startY = 20 + getRandomOffset(30);
      const path = createPath([
        { x: startX, y: startY },
        { x: currentBounds.width * 0.7, y: currentBounds.height * 0.25 },
        { x: currentBounds.thylakoidCenter.x + getRandomOffset(15), y: currentBounds.thylakoidCenter.y + getRandomOffset(15) },
      ]);
      const sunlight = createParticle('sunlight', startX, startY, path, 350);
      particlesRef.current.push(sunlight);
      createCallback(sunlight);
      lastSpawnTimeRef.current.sunlight = now;
    }

    if (!lastSpawnTimeRef.current.adp || now - lastSpawnTimeRef.current.adp > spawnInterval * 1.2) {
      const startX = currentBounds.stromaCenter.x + getRandomOffset(30);
      const startY = currentBounds.stromaCenter.y + getRandomOffset(20);
      const path = createPath([
        { x: startX, y: startY },
        { x: currentBounds.thylakoidCenter.x + getRandomOffset(10), y: currentBounds.thylakoidCenter.y + getRandomOffset(10) },
      ]);
      const adp = createParticle('adp', startX, startY, path, 300);
      particlesRef.current.push(adp);
      createCallback(adp);
      lastSpawnTimeRef.current.adp = now;
    }
  }, []);

  const spawnDarkReactionParticles = useCallback(() => {
    const now = Date.now();
    const currentSpeed = speedRef.current;
    const spawnInterval = 1000 / currentSpeed;
    const currentBounds = boundsRef.current;
    const { onParticleCreated: createCallback, onCO2Consumed } = callbacksRef.current;

    if (currentStageRef.current === 'light') return;

    if (!lastSpawnTimeRef.current.co2 || now - lastSpawnTimeRef.current.co2 > spawnInterval) {
      const startX = currentBounds.width * 0.9 + getRandomOffset(20);
      const startY = currentBounds.height * 0.4 + getRandomOffset(30);
      const path = createPath([
        { x: startX, y: startY },
        { x: currentBounds.width * 0.7, y: currentBounds.height * 0.45 },
        { x: currentBounds.stromaCenter.x + getRandomOffset(20), y: currentBounds.stromaCenter.y + getRandomOffset(15) },
      ]);
      const co2 = createParticle('co2', startX, startY, path, 500);
      particlesRef.current.push(co2);
      createCallback(co2);
      onCO2Consumed(0.5);
      lastSpawnTimeRef.current.co2 = now;
    }
  }, []);

  const updateParticle = useCallback((particle: Particle, deltaTime: number): Particle | null => {
    const currentSpeed = speedRef.current;
    const updatedParticle = { ...particle };
    updatedParticle.life += deltaTime * currentSpeed * 60;
    updatedParticle.rotation += 0.02 * currentSpeed;
    updatedParticle.pulsePhase += 0.05 * currentSpeed;

    if (updatedParticle.path.length > 0 && updatedParticle.pathIndex < updatedParticle.path.length - 1) {
      const moveSpeed = 0.02 * currentSpeed;
      updatedParticle.pathIndex = Math.min(
        updatedParticle.pathIndex + moveSpeed * deltaTime * 60,
        updatedParticle.path.length - 1
      );
      const currentIndex = Math.floor(updatedParticle.pathIndex);
      const nextIndex = Math.min(currentIndex + 1, updatedParticle.path.length - 1);
      const t = updatedParticle.pathIndex - currentIndex;
      
      const current = updatedParticle.path[currentIndex];
      const next = updatedParticle.path[nextIndex];
      updatedParticle.x = current.x + (next.x - current.x) * t;
      updatedParticle.y = current.y + (next.y - current.y) * t;
    }

    if (updatedParticle.life >= updatedParticle.maxLife * 0.8) {
      updatedParticle.opacity = 1 - (updatedParticle.life - updatedParticle.maxLife * 0.8) / (updatedParticle.maxLife * 0.2);
    }

    if (updatedParticle.life >= updatedParticle.maxLife) {
      return null;
    }

    return updatedParticle;
  }, []);

  const handleParticleDeath = useCallback((particle: Particle) => {
    const currentBounds = boundsRef.current;
    const {
      onParticleCreated: createCallback,
      onOxygenProduced,
      onATPProduced,
      onGlucoseProduced,
    } = callbacksRef.current;

    if (particle.type === 'h2o' && timeOfDayRef.current === 'day' && currentStageRef.current !== 'dark') {
      const o2Path = createPath([
        { x: particle.x, y: particle.y },
        { x: particle.x + getRandomOffset(30), y: particle.y - 50 },
        { x: particle.x + getRandomOffset(50), y: particle.y - 120 },
        { x: particle.x + getRandomOffset(40), y: 30 },
      ]);
      const o2 = createParticle('o2', particle.x, particle.y, o2Path, 450);
      particlesRef.current.push(o2);
      createCallback(o2);
      onOxygenProduced(0.8);

      const atpPath = createPath([
        { x: particle.x, y: particle.y },
        { x: currentBounds.stromaCenter.x + getRandomOffset(25), y: currentBounds.stromaCenter.y + getRandomOffset(20) },
      ]);
      const atp = createParticle('atp', particle.x, particle.y, atpPath, 350);
      particlesRef.current.push(atp);
      createCallback(atp);
      onATPProduced(0.6);

      const nadphPath = createPath([
        { x: particle.x + 5, y: particle.y },
        { x: currentBounds.stromaCenter.x + getRandomOffset(20), y: currentBounds.stromaCenter.y + getRandomOffset(25) },
      ]);
      const nadph = createParticle('nadph', particle.x + 5, particle.y, nadphPath, 350);
      particlesRef.current.push(nadph);
      createCallback(nadph);
    }

    if (particle.type === 'co2' && currentStageRef.current !== 'light') {
      const glucosePath = createPath([
        { x: particle.x, y: particle.y },
        { x: particle.x + getRandomOffset(15), y: particle.y + getRandomOffset(15) },
        { x: currentBounds.leafCenter.x + getRandomOffset(40), y: currentBounds.leafCenter.y + getRandomOffset(30) },
        { x: currentBounds.width * 0.15 + getRandomOffset(30), y: currentBounds.height * 0.85 + getRandomOffset(20) },
      ]);
      const glucose = createParticle('glucose', particle.x, particle.y, glucosePath, 600);
      particlesRef.current.push(glucose);
      createCallback(glucose);
      onGlucoseProduced(0.5);
    }

    if (particle.type === 'atp') {
      const adpPath = createPath([
        { x: particle.x, y: particle.y },
        { x: particle.x + getRandomOffset(10), y: particle.y + getRandomOffset(10) },
      ]);
      const adp = createParticle('adp', particle.x, particle.y, adpPath, 200);
      particlesRef.current.push(adp);
      createCallback(adp);

      const piPath = createPath([
        { x: particle.x + 5, y: particle.y },
        { x: particle.x + getRandomOffset(15), y: particle.y + getRandomOffset(15) },
      ]);
      const pi = createParticle('pi', particle.x + 5, particle.y, piPath, 200);
      particlesRef.current.push(pi);
      createCallback(pi);
    }
  }, []);

  const animate = useCallback(() => {
    if (!isPlayingRef.current) return;

    timeRef.current += 16;
    const deltaTime = 16 / 1000;

    spawnLightReactionParticles();
    spawnDarkReactionParticles();

    const updatedParticles: Particle[] = [];
    const deadParticles: Particle[] = [];

    for (const particle of particlesRef.current) {
      const updated = updateParticle(particle, deltaTime);
      if (updated) {
        updatedParticles.push(updated);
      } else {
        deadParticles.push(particle);
      }
    }

    const { onParticleRemoved, onParticlesUpdated } = callbacksRef.current;
    for (const deadParticle of deadParticles) {
      handleParticleDeath(deadParticle);
      onParticleRemoved(deadParticle.id);
    }

    particlesRef.current = updatedParticles;
    onParticlesUpdated(updatedParticles);

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [spawnLightReactionParticles, spawnDarkReactionParticles, updateParticle, handleParticleDeath]);

  useEffect(() => {
    if (isPlaying) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(animate);
    } else if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    };
  }, [isPlaying, animate]);

  const getTime = useCallback(() => timeRef.current, []);

  const getParticles = useCallback(() => particlesRef.current, []);

  return { getTime, getParticles };
};
