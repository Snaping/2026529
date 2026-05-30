import { create } from 'zustand';
import { computeCarnotCycle, type CycleData, type ProcessPhase } from '@/utils/thermodynamics';

interface CarnotState {
  T_H: number;
  T_C: number;
  cycle: CycleData;
  currentPhase: ProcessPhase;
  phaseProgress: number;
  isPlaying: boolean;
  animationSpeed: number;
  setT_H: (t: number) => void;
  setT_C: (t: number) => void;
  setPhase: (p: ProcessPhase) => void;
  setPhaseProgress: (p: number) => void;
  togglePlay: () => void;
  setPlaying: (v: boolean) => void;
  setAnimationSpeed: (s: number) => void;
  resetAnimation: () => void;
}

function recalc(T_H: number, T_C: number): CycleData {
  return computeCarnotCycle(T_H, T_C);
}

export const useCarnotStore = create<CarnotState>((set) => ({
  T_H: 600,
  T_C: 300,
  cycle: recalc(600, 300),
  currentPhase: 'AB',
  phaseProgress: 0,
  isPlaying: true,
  animationSpeed: 1,
  setT_H: (T_H) =>
    set((s) => ({ T_H, cycle: recalc(T_H, s.T_C) })),
  setT_C: (T_C) =>
    set((s) => ({ T_C, cycle: recalc(s.T_H, T_C) })),
  setPhase: (currentPhase) => set({ currentPhase, phaseProgress: 0 }),
  setPhaseProgress: (phaseProgress) => set({ phaseProgress }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
  resetAnimation: () =>
    set({ currentPhase: 'AB', phaseProgress: 0, isPlaying: true }),
}));
