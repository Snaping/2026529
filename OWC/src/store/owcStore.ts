import { create } from 'zustand'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
}

interface OWCStore {
  waveHeight: number
  waveFrequency: number
  chamberWidth: number
  chamberHeight: number
  isPlaying: boolean
  currentPhase: 'compression' | 'expansion'
  turbineRPM: number
  powerOutput: number
  turbineAngle: number
  time: number
  airParticles: Particle[]
  waterLevel: number
  airflowSpeed: number
  setWaveHeight: (v: number) => void
  setWaveFrequency: (v: number) => void
  setChamberWidth: (v: number) => void
  setChamberHeight: (v: number) => void
  togglePlay: () => void
  updateTime: (dt: number) => void
  setPhase: (p: 'compression' | 'expansion') => void
  setTurbineRPM: (v: number) => void
  setPowerOutput: (v: number) => void
  setTurbineAngle: (v: number) => void
  setAirParticles: (p: Particle[]) => void
  setWaterLevel: (v: number) => void
  setAirflowSpeed: (v: number) => void
  reset: () => void
}

const initialState = {
  waveHeight: 1.5,
  waveFrequency: 0.4,
  chamberWidth: 120,
  chamberHeight: 200,
  isPlaying: false,
  currentPhase: 'compression' as const,
  turbineRPM: 0,
  powerOutput: 0,
  turbineAngle: 0,
  time: 0,
  airParticles: [] as Particle[],
  waterLevel: 0,
  airflowSpeed: 0,
}

export type { Particle }
export { initialState }
export default create<OWCStore>((set) => ({
  ...initialState,
  setWaveHeight: (v) => set({ waveHeight: v }),
  setWaveFrequency: (v) => set({ waveFrequency: v }),
  setChamberWidth: (v) => set({ chamberWidth: v }),
  setChamberHeight: (v) => set({ chamberHeight: v }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  updateTime: (dt) => set((s) => ({ time: s.time + dt })),
  setPhase: (p) => set({ currentPhase: p }),
  setTurbineRPM: (v) => set({ turbineRPM: v }),
  setPowerOutput: (v) => set({ powerOutput: v }),
  setTurbineAngle: (v) => set({ turbineAngle: v }),
  setAirParticles: (p) => set({ airParticles: p }),
  setWaterLevel: (v) => set({ waterLevel: v }),
  setAirflowSpeed: (v) => set({ airflowSpeed: v }),
  reset: () => set(initialState),
}))
