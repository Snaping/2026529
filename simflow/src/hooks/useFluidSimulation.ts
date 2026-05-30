import { useRef, useEffect, useCallback } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { SPHSolver } from '@/physics/SPHSolver';
import { computeAnalysisData } from '@/utils/analysis';
import type { ScenePreset, SimulationParams } from '@/types/fluid';

export const useFluidSimulation = (scene: ScenePreset, params: SimulationParams) => {
  const solverRef = useRef<SPHSolver | null>(null);
  const { setAnalysisData, setFps, isRunning } = useSimulationStore();
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    solverRef.current = new SPHSolver(params);
    if (scene.initialVelocity) {
      solverRef.current.reset(scene.initialVelocity);
    }
    
    return () => {
      solverRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (solverRef.current) {
      solverRef.current.setParams(params);
    }
  }, [params]);

  useEffect(() => {
    if (solverRef.current && scene.initialVelocity) {
      solverRef.current.reset(scene.initialVelocity);
    }
  }, [scene]);

  const step = useCallback((obstacles: any[], mouseInteraction: any | null) => {
    if (!solverRef.current || !isRunning) return;

    const startTime = performance.now();
    
    solverRef.current.step(obstacles, mouseInteraction);

    frameCountRef.current++;
    const now = performance.now();
    if (now - lastTimeRef.current >= 1000) {
      const fps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
      setFps(fps);
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }

    if (frameCountRef.current % 30 === 0) {
      const particles = solverRef.current.getParticles();
      const currentParams = solverRef.current.getParams();
      const analysis = computeAnalysisData(particles, currentParams);
      setAnalysisData(analysis);
    }

    const endTime = performance.now();
    return endTime - startTime;
  }, [isRunning, setAnalysisData, setFps]);

  const reset = useCallback(() => {
    if (solverRef.current) {
      solverRef.current.reset(scene.initialVelocity);
    }
  }, [scene]);

  const getPositions = useCallback(() => {
    return solverRef.current?.getPositions() || new Float32Array();
  }, []);

  const getColors = useCallback(() => {
    return solverRef.current?.getColors() || new Float32Array();
  }, []);

  const getVelocities = useCallback(() => {
    return solverRef.current?.getVelocities() || new Float32Array();
  }, []);

  const getPressures = useCallback(() => {
    return solverRef.current?.getPressures() || new Float32Array();
  }, []);

  const getDensities = useCallback(() => {
    return solverRef.current?.getDensities() || new Float32Array();
  }, []);

  const updateColorsByVelocity = useCallback(() => {
    solverRef.current?.setParticleColorsByVelocity();
  }, []);

  const updateColorsByPressure = useCallback(() => {
    solverRef.current?.setParticleColorsByPressure();
  }, []);

  return {
    step,
    reset,
    getPositions,
    getColors,
    getVelocities,
    getPressures,
    getDensities,
    updateColorsByVelocity,
    updateColorsByPressure,
  };
};
