import { create } from 'zustand';
import { SimulationState, LagrangeLabel } from '../types/simulation';

interface SimulationStore extends SimulationState {
  resetTrigger: number;
  togglePlaying: () => void;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: number) => void;
  setTime: (time: number) => void;
  toggleTrails: () => void;
  toggleLabels: () => void;
  toggleOrbits: () => void;
  setZoom: (zoom: number) => void;
  setCenter: (x: number, y: number) => void;
  setSelectedPoint: (point: LagrangeLabel | null) => void;
  resetView: () => void;
  resetSimulation: () => void;
}

export const useSimulationStore = create<SimulationStore>((set) => ({
  isPlaying: true,
  speed: 1,
  time: 0,
  showTrails: true,
  showLabels: true,
  showOrbits: true,
  zoom: 1,
  centerX: 0,
  centerY: 0,
  selectedPoint: null,
  resetTrigger: 0,

  togglePlaying: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setSpeed: (speed) => set({ speed }),
  setTime: (time) => set({ time }),
  toggleTrails: () => set((state) => ({ showTrails: !state.showTrails })),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  toggleOrbits: () => set((state) => ({ showOrbits: !state.showOrbits })),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
  setCenter: (x, y) => set({ centerX: x, centerY: y }),
  setSelectedPoint: (point) => set({ selectedPoint: point }),

  resetView: () => set({ zoom: 1, centerX: 0, centerY: 0 }),

  resetSimulation: () =>
    set((state) => ({
      time: 0,
      isPlaying: true,
      speed: 1,
      zoom: 1,
      centerX: 0,
      centerY: 0,
      selectedPoint: null,
      resetTrigger: state.resetTrigger + 1,
    })),
}));
