
import { create } from 'zustand';

export interface SimulationState {
  isPlaying: boolean;
  time: number;
  timeScale: number;
  blackHoleMass1: number;
  blackHoleMass2: number;
  separation: number;
  showGrid: boolean;
  showOrbit: boolean;
  showDetector: boolean;
  detectorDistance: number;
  waveAmplitude: number;
  currentStrain: number;
  strainHistory: number[];
  maxHistoryLength: number;
}

export interface SimulationActions {
  togglePlay: () => void;
  setTimeScale: (scale: number) => void;
  setBlackHoleMass1: (mass: number) => void;
  setBlackHoleMass2: (mass: number) => void;
  setSeparation: (separation: number) => void;
  setShowGrid: (show: boolean) => void;
  setShowOrbit: (show: boolean) => void;
  setShowDetector: (show: boolean) => void;
  setDetectorDistance: (distance: number) => void;
  setWaveAmplitude: (amplitude: number) => void;
  setCurrentStrain: (strain: number) => void;
  addStrainToHistory: (strain: number) => void;
  updateTime: (delta: number) => void;
  reset: () => void;
}

export const useSimulationStore = create<SimulationState & SimulationActions>((set, get) => ({
  isPlaying: false,
  time: 0,
  timeScale: 1,
  blackHoleMass1: 30,
  blackHoleMass2: 25,
  separation: 15,
  showGrid: true,
  showOrbit: true,
  showDetector: true,
  detectorDistance: 100,
  waveAmplitude: 0.5,
  currentStrain: 0,
  strainHistory: [],
  maxHistoryLength: 500,

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setTimeScale: (scale) => set({ timeScale: scale }),
  setBlackHoleMass1: (mass) => set({ blackHoleMass1: mass }),
  setBlackHoleMass2: (mass) => set({ blackHoleMass2: mass }),
  setSeparation: (separation) => set({ separation }),
  setShowGrid: (show) => set({ showGrid: show }),
  setShowOrbit: (show) => set({ showOrbit: show }),
  setShowDetector: (show) => set({ showDetector: show }),
  setDetectorDistance: (distance) => set({ detectorDistance: distance }),
  setWaveAmplitude: (amplitude) => set({ waveAmplitude: amplitude }),
  setCurrentStrain: (strain) => set({ currentStrain: strain }),
  addStrainToHistory: (strain) =>
    set((state) => {
      const newHistory = [...state.strainHistory, strain];
      if (newHistory.length > state.maxHistoryLength) {
        newHistory.shift();
      }
      return { strainHistory: newHistory };
    }),
  updateTime: (delta) =>
    set((state) => ({
      time: state.isPlaying ? state.time + delta * state.timeScale : state.time
    })),
  reset: () =>
    set({
      isPlaying: false,
      time: 0,
      strainHistory: [],
      currentStrain: 0
    })
}));
