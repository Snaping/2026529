
import { useState, useRef, useCallback, useEffect } from 'react';
import { EnergyParticle } from '../types';

export const useAnimation = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [particles, setParticles] = useState<EnergyParticle[]>([]);
  const [currentEnergy, setCurrentEnergy] = useState(10000);
  const [energyLevel, setEnergyLevel] = useState(0);
  
  const animationRef = useRef<number | null>(null);
  const particleIdRef = useRef(0);
  const lastTimeRef = useRef(0);

  const generateParticle = useCallback((fromLevel: number, toLevel: number) => {
    const startY = 80 - fromLevel * 18;
    const endY = 80 - toLevel * 18;
    
    const newParticle: EnergyParticle = {
      id: particleIdRef.current++,
      x: 50 + (Math.random() - 0.5) * 30,
      y: startY,
      targetX: 50 + (Math.random() - 0.5) * 20,
      targetY: endY,
      opacity: 1,
      size: 4 + Math.random() * 4,
    };
    return newParticle;
  }, []);

  const animate = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const deltaTime = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    setParticles(prev => {
      let updated = prev.map(p => {
        const dx = (p.targetX - p.x) * deltaTime * speed * 2;
        const dy = (p.targetY - p.y) * deltaTime * speed * 2;
        const newOpacity = p.opacity - deltaTime * speed * 0.3;
        
        return {
          ...p,
          x: p.x + dx,
          y: p.y + dy,
          opacity: Math.max(0, newOpacity),
        };
      }).filter(p => p.opacity > 0);

      if (Math.random() < 0.1 * speed) {
        const fromLevel = Math.floor(Math.random() * 3);
        updated.push(generateParticle(fromLevel, fromLevel + 1));
      }

      return updated;
    });

    setCurrentEnergy(prev => {
      const newEnergy = prev - deltaTime * speed * 100;
      if (newEnergy <= 0) {
        setEnergyLevel(l => (l + 1) % 4);
        return 10000;
      }
      return newEnergy;
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [speed, generateParticle]);

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, animate]);

  const togglePlay = () => setIsPlaying(p => !p);
  
  const reset = () => {
    setIsPlaying(false);
    setParticles([]);
    setCurrentEnergy(10000);
    setEnergyLevel(0);
    particleIdRef.current = 0;
  };

  return {
    isPlaying,
    speed,
    setSpeed,
    particles,
    currentEnergy,
    energyLevel,
    togglePlay,
    reset,
  };
};
