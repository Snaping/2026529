import { create } from 'zustand'

export type ModuleType = 'transition' | 'wavefunction' | 'tunneling' | 'doubleslit'

interface QuantumState {
  activeModule: ModuleType
  setActiveModule: (m: ModuleType) => void
  transitionFrom: number
  transitionTo: number
  setTransition: (from: number, to: number) => void
  transitionType: 'emission' | 'absorption'
  setTransitionType: (t: 'emission' | 'absorption') => void
  tunnelingBarrierWidth: number
  tunnelingBarrierHeight: number
  setTunnelingParams: (w: number, h: number) => void
  wavefunctionN: number
  setWavefunctionN: (n: number) => void
  showSuperposition: boolean
  toggleSuperposition: () => void
  doubleslitSpeed: number
  setDoubleslitSpeed: (s: number) => void
  isAutoPlaying: boolean
  toggleAutoPlay: () => void
  doubleslitReset: number
  triggerDoubleslitReset: () => void
}

export const useQuantumStore = create<QuantumState>((set) => ({
  activeModule: 'transition',
  setActiveModule: (m) => set({ activeModule: m }),
  transitionFrom: 3,
  transitionTo: 1,
  setTransition: (from, to) => set({ transitionFrom: from, transitionTo: to }),
  transitionType: 'emission',
  setTransitionType: (t) => set({ transitionType: t }),
  tunnelingBarrierWidth: 0.3,
  tunnelingBarrierHeight: 1.5,
  setTunnelingParams: (w, h) => set({ tunnelingBarrierWidth: w, tunnelingBarrierHeight: h }),
  wavefunctionN: 1,
  setWavefunctionN: (n) => set({ wavefunctionN: n }),
  showSuperposition: false,
  toggleSuperposition: () => set((s) => ({ showSuperposition: !s.showSuperposition })),
  doubleslitSpeed: 5,
  setDoubleslitSpeed: (s) => set({ doubleslitSpeed: s }),
  isAutoPlaying: true,
  toggleAutoPlay: () => set((s) => ({ isAutoPlaying: !s.isAutoPlaying })),
  doubleslitReset: 0,
  triggerDoubleslitReset: () => set((s) => ({ doubleslitReset: s.doubleslitReset + 1 })),
}))
