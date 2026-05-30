import { useState, useEffect, useRef, useCallback } from 'react';
import { TestParticle, LagrangePoint, CelestialBody, Star } from '../types/simulation';
import {
  DEFAULT_CONFIG,
  computeLagrangePoints,
  createTestParticles,
  rk4Step,
  generateStars,
  EARTH_MOON_MU,
} from '../utils/physics';
import { useSimulationStore } from '../store/useSimulationStore';

export function useSimulation() {
  const [particles, setParticles] = useState<TestParticle[]>([]);
  const [lagrangePoints, setLagrangePoints] = useState<LagrangePoint[]>([]);
  const [celestialBodies, setCelestialBodies] = useState<CelestialBody[]>([]);
  const [stars, setStars] = useState<Star[]>([]);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  const resetTrigger = useSimulationStore((state) => state.resetTrigger);

  const initSimulation = useCallback(() => {
    const points = computeLagrangePoints(EARTH_MOON_MU);
    setLagrangePoints(points);

    const newParticles = createTestParticles(points, 3);
    setParticles(newParticles);

    const bodies: CelestialBody[] = [
      {
        id: 'earth',
        name: '地球',
        mass: 1 - EARTH_MOON_MU,
        position: { x: -EARTH_MOON_MU, y: 0 },
        velocity: { x: 0, y: 0 },
        radius: 25,
        color: '#2d8fff',
        glowColor: 'rgba(45, 143, 255, 0.4)',
      },
      {
        id: 'moon',
        name: '月球',
        mass: EARTH_MOON_MU,
        position: { x: 1 - EARTH_MOON_MU, y: 0 },
        velocity: { x: 0, y: 0 },
        radius: 10,
        color: '#b8c4d0',
        glowColor: 'rgba(184, 196, 208, 0.4)',
      },
    ];
    setCelestialBodies(bodies);

    const newStars = generateStars(200, 2000, 2000);
    setStars(newStars);
  }, []);

  const stepSimulation = useCallback(
    (speed: number, dt: number = DEFAULT_CONFIG.timeStep) => {
      setParticles((prevParticles) =>
        prevParticles.map((particle) => {
          const steps = Math.ceil(speed);
          let currentState = { ...particle };

          for (let i = 0; i < steps; i++) {
            const result = rk4Step(currentState, EARTH_MOON_MU, dt * speed / steps);
            currentState = {
              ...currentState,
              position: result.position,
              velocity: result.velocity,
              trail: [...currentState.trail, result.position].slice(-particle.maxTrailLength),
            };
          }

          const dist = Math.sqrt(
            currentState.position.x * currentState.position.x +
            currentState.position.y * currentState.position.y
          );
          if (dist > 3 || dist < 0.01) {
            const points = computeLagrangePoints(EARTH_MOON_MU);
            const associatedPointData = points.find(p => p.label === particle.associatedPoint);
            if (associatedPointData) {
              const angle = Math.random() * Math.PI * 2;
              const radius = 0.01 + Math.random() * 0.02;
              const newPos = {
                x: associatedPointData.position.x + Math.cos(angle) * radius,
                y: associatedPointData.position.y + Math.sin(angle) * radius,
              };
              const r = Math.sqrt((newPos.x + EARTH_MOON_MU) ** 2 + newPos.y ** 2);
              const v = Math.sqrt((1 - EARTH_MOON_MU) / r);
              const velAngle = Math.atan2(newPos.y, newPos.x + EARTH_MOON_MU) + Math.PI / 2;
              return {
                ...particle,
                position: newPos,
                velocity: {
                  x: Math.cos(velAngle) * v - newPos.y,
                  y: Math.sin(velAngle) * v + newPos.x,
                },
                trail: [],
              };
            }
          }

          return currentState;
        })
      );
    },
    []
  );

  const startAnimation = useCallback(
    (isPlaying: boolean, speed: number, onTimeUpdate: (time: number) => void) => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      const animate = (timestamp: number) => {
        if (!lastTimeRef.current) lastTimeRef.current = timestamp;
        const delta = timestamp - lastTimeRef.current;

        if (isPlaying && delta > 16) {
          stepSimulation(speed);
          onTimeUpdate(delta);
          lastTimeRef.current = timestamp;
        }

        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);
    },
    [stepSimulation]
  );

  const stopAnimation = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }
  }, []);

  const resetParticles = useCallback(() => {
    const points = computeLagrangePoints(EARTH_MOON_MU);
    const newParticles = createTestParticles(points, 3);
    setParticles(newParticles);
  }, []);

  useEffect(() => {
    initSimulation();
    return () => stopAnimation();
  }, [initSimulation, stopAnimation]);

  useEffect(() => {
    if (resetTrigger > 0) {
      resetParticles();
    }
  }, [resetTrigger, resetParticles]);

  return {
    particles,
    lagrangePoints,
    celestialBodies,
    stars,
    startAnimation,
    stopAnimation,
    stepSimulation,
    resetParticles,
    initSimulation,
  };
}
