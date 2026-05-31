import { useState, useEffect, useRef, useCallback } from 'react';
import { SimulationEngine } from '../engine/SimulationEngine';
import { EnvParams, GreenStrategy, SimulationStats, StatsHistory, ScenarioConfig } from '../engine/types';
import { PRESET_SCENARIOS } from '../engine/scenarios';
import { CellState } from '../engine/types';

const HISTORY_MAX_LENGTH = 200;

export function useSimulation() {
  const engineRef = useRef<SimulationEngine>(new SimulationEngine());
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [currentScenario, setCurrentScenario] = useState<ScenarioConfig>(PRESET_SCENARIOS[0]);
  const [params, setParams] = useState<EnvParams>(PRESET_SCENARIOS[0].defaultParams);
  const [strategy, setStrategy] = useState<GreenStrategy>(PRESET_SCENARIOS[0].defaultStrategy);
  const [stats, setStats] = useState<SimulationStats | null>(null);
  const [history, setHistory] = useState<StatsHistory>([]);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number } | null>(null);
  const [brushState, setBrushState] = useState<CellState | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    engineRef.current.init(currentScenario);
    setParams(currentScenario.defaultParams);
    setStrategy(currentScenario.defaultStrategy);
    const initialStats = engineRef.current.getStats();
    setStats(initialStats);
    setHistory([initialStats]);
  }, [currentScenario]);

  useEffect(() => {
    engineRef.current.setParams(params);
  }, [params]);

  useEffect(() => {
    engineRef.current.setStrategy(strategy);
  }, [strategy]);

  const step = useCallback(() => {
    engineRef.current.step();
    const newStats = engineRef.current.getStats();
    setStats(newStats);
    setHistory(prev => {
      const newHistory = [...prev, newStats];
      if (newHistory.length > HISTORY_MAX_LENGTH) {
        return newHistory.slice(-HISTORY_MAX_LENGTH);
      }
      return newHistory;
    });
  }, []);

  const animate = useCallback((timestamp: number) => {
    if (timestamp - lastUpdateRef.current >= speed) {
      step();
      lastUpdateRef.current = timestamp;
    }
    animationRef.current = requestAnimationFrame(animate);
  }, [speed, step]);

  const start = useCallback(() => {
    if (!isRunning) {
      setIsRunning(true);
      lastUpdateRef.current = performance.now();
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [isRunning, animate]);

  const pause = useCallback(() => {
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    pause();
    engineRef.current.reset();
    const initialStats = engineRef.current.getStats();
    setStats(initialStats);
    setHistory([initialStats]);
  }, [pause]);

  const setCellState = useCallback((x: number, y: number, state: CellState) => {
    engineRef.current.setCellState(x, y, state);
    const newStats = engineRef.current.getStats();
    setStats(newStats);
    setHistory(prev => {
      const last = prev[prev.length - 1];
      if (last && last.generation === newStats.generation) {
        return [...prev.slice(0, -1), newStats];
      }
      return [...prev, newStats];
    });
  }, []);

  const getGrid = useCallback(() => engineRef.current.getGrid(), []);
  const getSize = useCallback(() => engineRef.current.getSize(), []);
  const getGeneration = useCallback(() => engineRef.current.getGeneration(), []);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    isRunning,
    start,
    pause,
    step,
    reset,
    speed,
    setSpeed,
    params,
    setParams,
    strategy,
    setStrategy,
    stats,
    history,
    currentScenario,
    setCurrentScenario,
    hoveredCell,
    setHoveredCell,
    brushState,
    setBrushState,
    setCellState,
    getGrid,
    getSize,
    getGeneration,
  };
}
