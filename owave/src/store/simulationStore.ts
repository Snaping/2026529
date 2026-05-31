import { create } from 'zustand';
import type { SimulationParams, EarthquakeParams } from '../physics/types';

interface SimulationState {
  isPlaying: boolean;
  isPaused: boolean;
  simulationTime: number;
  maxWaveHeight: number;
  totalEnergy: number;
  earthquakeProgress: number;
  isEarthquakeActive: boolean;
  showEnergyOverlay: boolean;
  showWireframe: boolean;
  cameraMode: 'orbit' | 'top' | 'side';

  params: SimulationParams;
  earthquakeParams: EarthquakeParams;

  setPlaying: (playing: boolean) => void;
  setPaused: (paused: boolean) => void;
  setSimulationTime: (time: number | ((prev: number) => number)) => void;
  setMaxWaveHeight: (height: number) => void;
  setTotalEnergy: (energy: number) => void;
  setEarthquakeProgress: (progress: number) => void;
  setIsEarthquakeActive: (active: boolean) => void;
  setShowEnergyOverlay: (show: boolean) => void;
  setShowWireframe: (show: boolean) => void;
  setCameraMode: (mode: 'orbit' | 'top' | 'side') => void;

  updateParams: (params: Partial<SimulationParams>) => void;
  updateEarthquakeParams: (params: Partial<EarthquakeParams>) => void;

  reset: () => void;
  triggerEarthquake: () => void;
}

const GRID_SIZE = 128;

const defaultParams: SimulationParams = {
  gravity: 9.81,
  damping: 0.02,
  waterDepth: 10,
  gridSize: GRID_SIZE,
  cellSize: 1,
  timeScale: 1.5,
};

const defaultEarthquakeParams: EarthquakeParams = {
  magnitude: 8.5,
  epicenterX: Math.floor(GRID_SIZE / 2),
  epicenterY: Math.floor(GRID_SIZE / 2),
  radius: Math.floor(GRID_SIZE / 4),
  duration: 3.0,
  startTime: 0,
};

export const useSimulationStore = create<SimulationState>((set) => ({
  isPlaying: true,
  isPaused: false,
  simulationTime: 0,
  maxWaveHeight: 0,
  totalEnergy: 0,
  earthquakeProgress: 0,
  isEarthquakeActive: false,
  showEnergyOverlay: false,
  showWireframe: false,
  cameraMode: 'orbit',

  params: defaultParams,
  earthquakeParams: defaultEarthquakeParams,

  setPlaying: (playing) => set({ isPlaying: playing }),
  setPaused: (paused) => set({ isPaused: paused }),
  setSimulationTime: (time) =>
    set((state) => ({
      simulationTime: typeof time === 'function' ? time(state.simulationTime) : time,
    })),
  setMaxWaveHeight: (height) => set({ maxWaveHeight: height }),
  setTotalEnergy: (energy) => set({ totalEnergy: energy }),
  setEarthquakeProgress: (progress) => set({ earthquakeProgress: progress }),
  setIsEarthquakeActive: (active) => set({ isEarthquakeActive: active }),
  setShowEnergyOverlay: (show) => set({ showEnergyOverlay: show }),
  setShowWireframe: (show) => set({ showWireframe: show }),
  setCameraMode: (mode) => set({ cameraMode: mode }),

  updateParams: (params) =>
    set((state) => ({
      params: { ...state.params, ...params },
    })),

  updateEarthquakeParams: (params) =>
    set((state) => ({
      earthquakeParams: { ...state.earthquakeParams, ...params },
    })),

  reset: () =>
    set({
      simulationTime: 0,
      maxWaveHeight: 0,
      totalEnergy: 0,
      earthquakeProgress: 0,
      isEarthquakeActive: false,
    }),

  triggerEarthquake: () =>
    set({
      isEarthquakeActive: true,
      earthquakeProgress: 0,
    }),
}));
