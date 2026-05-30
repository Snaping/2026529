import { useRef, useEffect, useCallback } from 'react';
import { AnimationState, ControlState } from '../types';
import { ASTRONOMICAL_CONSTANTS, VISUAL_SCALE, ANIMATION_CONFIG } from '../data/constants';
import { calculateOrbitalPosition, checkTransit } from '../utils/astronomy';

interface UseAnimationLoopOptions {
  controlState: ControlState;
  onStateUpdate: (state: AnimationState) => void;
}

export const useAnimationLoop = ({ controlState, onStateUpdate }: UseAnimationLoopOptions) => {
  const animationRef = useRef<number | null>(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef(0);
  const trajectoryRef = useRef<{ x: number; y: number }[]>([]);
  const wasTransitingRef = useRef(false);

  const updateState = useCallback((deltaTime: number) => {
    if (!controlState.isPlaying) return;

    const timeScale = ANIMATION_CONFIG.baseSpeed * controlState.speed;
    timeRef.current += deltaTime * timeScale;
    const time = timeRef.current;

    const venusOrbit = calculateOrbitalPosition(
      time,
      ASTRONOMICAL_CONSTANTS.VENUS_ORBITAL_PERIOD,
      VISUAL_SCALE.VENUS_ORBIT_SCALE,
      ASTRONOMICAL_CONSTANTS.VENUS_ORBIT_INCLINATION
    );

    const earthOrbit = calculateOrbitalPosition(
      time + 180,
      ASTRONOMICAL_CONSTANTS.EARTH_ORBITAL_PERIOD,
      VISUAL_SCALE.EARTH_ORBIT_SCALE
    );

    const transit = checkTransit(
      venusOrbit.x,
      venusOrbit.y,
      venusOrbit.z,
      earthOrbit.x,
      earthOrbit.y,
      VISUAL_SCALE.SUN_DISPLAY_RADIUS
    );

    if (transit.isTransiting) {
      trajectoryRef.current.push({ x: transit.shadowX, y: transit.shadowY });
      if (trajectoryRef.current.length > 500) {
        trajectoryRef.current.shift();
      }
    } else if (wasTransitingRef.current && !transit.isTransiting) {
      trajectoryRef.current = [];
    }
    wasTransitingRef.current = transit.isTransiting;

    const newState: AnimationState = {
      venus: {
        x: venusOrbit.x,
        y: venusOrbit.y,
        angle: Math.atan2(venusOrbit.y, venusOrbit.x),
        velocity: 0,
        radius: VISUAL_SCALE.VENUS_DISPLAY_RADIUS,
        orbitRadius: VISUAL_SCALE.VENUS_ORBIT_SCALE,
      },
      earth: {
        x: earthOrbit.x,
        y: earthOrbit.y,
        angle: Math.atan2(earthOrbit.y, earthOrbit.x),
        velocity: 0,
        radius: VISUAL_SCALE.EARTH_DISPLAY_RADIUS,
        orbitRadius: VISUAL_SCALE.EARTH_ORBIT_SCALE,
      },
      sun: {
        x: 0,
        y: 0,
        radius: VISUAL_SCALE.SUN_DISPLAY_RADIUS,
      },
      transit: {
        ...transit,
        transitProgress: transit.isTransiting ? 0.5 : 0,
        entryTime: 0,
        exitTime: 0,
      },
      time: timeRef.current,
      trajectoryPoints: [...trajectoryRef.current],
    };

    onStateUpdate(newState);
  }, [controlState.isPlaying, controlState.speed, onStateUpdate]);

  const animate = useCallback((timestamp: number) => {
    if (lastFrameRef.current === 0) {
      lastFrameRef.current = timestamp;
    }

    const deltaTime = timestamp - lastFrameRef.current;
    lastFrameRef.current = timestamp;

    updateState(deltaTime);
    animationRef.current = requestAnimationFrame(animate);
  }, [updateState]);

  useEffect(() => {
    if (controlState.isPlaying) {
      lastFrameRef.current = 0;
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [controlState.isPlaying, animate]);

  const reset = useCallback(() => {
    timeRef.current = 0;
    trajectoryRef.current = [];
    wasTransitingRef.current = false;
    lastFrameRef.current = 0;
  }, []);

  return { reset };
};
