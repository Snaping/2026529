import { create } from 'zustand';
import type { SimulationMode } from '@/types/elnino';

interface SimulationState {
  mode: SimulationMode;
  time: number;
  isPlaying: boolean;
  speed: number;
  selectedRegion: string | null;
  showCurrents: boolean;
  showParticles: boolean;
  showTemperatureLabels: boolean;
  setMode: (mode: SimulationMode) => void;
  setTime: (time: number) => void;
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
  setSelectedRegion: (regionId: string | null) => void;
  toggleCurrents: () => void;
  toggleParticles: () => void;
  toggleTemperatureLabels: () => void;
  reset: () => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
  mode: 'normal',
  time: 0,
  isPlaying: false,
  speed: 1,
  selectedRegion: null,
  showCurrents: true,
  showParticles: true,
  showTemperatureLabels: false,

  setMode: (mode) => set({ mode, time: 0 }),
  setTime: (time) => set({ time }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setSpeed: (speed) => set({ speed }),
  setSelectedRegion: (regionId) => set({ selectedRegion: regionId }),
  toggleCurrents: () => set((state) => ({ showCurrents: !state.showCurrents })),
  toggleParticles: () => set((state) => ({ showParticles: !state.showParticles })),
  toggleTemperatureLabels: () => set((state) => ({ showTemperatureLabels: !state.showTemperatureLabels })),
  reset: () => set({ time: 0, isPlaying: false }),
}));
