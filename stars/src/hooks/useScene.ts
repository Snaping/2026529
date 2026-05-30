import { useEffect, useRef, useState, useCallback } from 'react';
import { SupernovaScene } from '../scenes/SupernovaScene';
import { defaultSupernovaType } from '../data/supernovaTypes';
import type { SupernovaType } from '../types';
import { AnimationPhase } from '../types';

export function useScene(containerRef: React.RefObject<HTMLElement>) {
  const sceneRef = useRef<SupernovaScene | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentPhase, setCurrentPhase] = useState<AnimationPhase>('collapse');
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [selectedType, setSelectedType] = useState<SupernovaType>(defaultSupernovaType);

  const handlePhaseChange = useCallback((phase: string, progress: number) => {
    setCurrentPhase(phase as AnimationPhase);
    setPhaseProgress(progress);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new SupernovaScene(containerRef.current, selectedType, handlePhaseChange);
    sceneRef.current = scene;
    scene.start();
    setIsPlaying(true);

    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, [containerRef, handlePhaseChange]);

  const togglePlay = useCallback(() => {
    if (!sceneRef.current) return;
    if (isPlaying) {
      sceneRef.current.pause();
      setIsPlaying(false);
    } else {
      sceneRef.current.start();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const reset = useCallback(() => {
    if (!sceneRef.current) return;
    sceneRef.current.reset();
  }, []);

  const changeSpeed = useCallback((newSpeed: number) => {
    if (!sceneRef.current) return;
    sceneRef.current.setSpeed(newSpeed);
    setSpeed(newSpeed);
  }, []);

  const changeSupernovaType = useCallback((type: SupernovaType) => {
    if (!sceneRef.current) return;
    sceneRef.current.setSupernovaType(type);
    setSelectedType(type);
  }, []);

  return {
    isPlaying,
    speed,
    currentPhase,
    phaseProgress,
    selectedType,
    togglePlay,
    reset,
    changeSpeed,
    changeSupernovaType,
  };
}
