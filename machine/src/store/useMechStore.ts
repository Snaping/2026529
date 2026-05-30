import { create } from 'zustand';

interface MechState {
  crankRadius: number;
  rodLength: number;
  rpm: number;
  crankAngle: number;
  isPlaying: boolean;
  setCrankRadius: (v: number) => void;
  setRodLength: (v: number) => void;
  setRpm: (v: number) => void;
  setCrankAngle: (v: number) => void;
  setIsPlaying: (v: boolean) => void;
  togglePlaying: () => void;
}

export const useMechStore = create<MechState>((set) => ({
  crankRadius: 60,
  rodLength: 180,
  rpm: 60,
  crankAngle: 0,
  isPlaying: true,
  setCrankRadius: (v) => set({ crankRadius: v }),
  setRodLength: (v) => set({ rodLength: v }),
  setRpm: (v) => set({ rpm: v }),
  setCrankAngle: (v) => set({ crankAngle: v }),
  setIsPlaying: (v) => set({ isPlaying: v }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
}));
