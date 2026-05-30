import { create } from 'zustand'

interface SimParams {
  G: number
  softening: number
  dt: number
  damping: number
  particleCount: number
}

interface SimStats {
  totalEnergy: number
  avgSpeed: number
  maxSpeed: number
  clustering: number
  particleCount: number
  elapsedSteps: number
}

interface SimulationState {
  G: number
  softening: number
  dt: number
  damping: number
  particleCount: number
  isPlaying: boolean
  isPanelOpen: boolean
  isScienceOpen: boolean
  activePreset: string
  interactionMode: 'attract' | 'repel' | 'add'
  totalEnergy: number
  avgSpeed: number
  maxSpeed: number
  clustering: number
  elapsedSteps: number
  setParam: <K extends keyof SimParams>(key: K, value: SimParams[K]) => void
  togglePlay: () => void
  reset: () => void
  setPreset: (name: string) => void
  setPanelOpen: (open: boolean) => void
  setScienceOpen: (open: boolean) => void
  setInteractionMode: (mode: 'attract' | 'repel' | 'add') => void
  updateStats: (stats: SimStats) => void
}

const initialState = {
  G: 1.0,
  softening: 10,
  dt: 0.5,
  damping: 0.999,
  particleCount: 200,
  isPlaying: true,
  isPanelOpen: true,
  isScienceOpen: false,
  activePreset: '均匀分布',
  interactionMode: 'attract' as const,
  totalEnergy: 0,
  avgSpeed: 0,
  maxSpeed: 0,
  clustering: 0,
  elapsedSteps: 0,
}

export const useSimulationStore = create<SimulationState>((set) => ({
  ...initialState,
  setParam: (key, value) => set({ [key]: value }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  reset: () =>
    set({
      ...initialState,
      isPlaying: false,
    }),
  setPreset: (name) => set({ activePreset: name }),
  setPanelOpen: (open) => set({ isPanelOpen: open }),
  setScienceOpen: (open) => set({ isScienceOpen: open }),
  setInteractionMode: (mode) => set({ interactionMode: mode }),
  updateStats: (stats) => set({ ...stats }),
}))
