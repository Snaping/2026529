import { create } from 'zustand'

export type Phase = 'crest' | 'rising' | 'trough' | 'falling'

interface SimulationState {
  isPlaying: boolean
  waveAmplitude: number
  waveFrequency: number
  speedMultiplier: number
  time: number
  waterColumnDisplacement: number
  chamberPressure: number
  turbineRPM: number
  instantPower: number
  currentPhase: Phase
  turbineAngle: number

  setPlaying: (v: boolean) => void
  togglePlaying: () => void
  setWaveAmplitude: (v: number) => void
  setWaveFrequency: (v: number) => void
  setSpeedMultiplier: (v: number) => void
  setTime: (v: number) => void
  incrementTime: (dt: number) => void
  setSimulationData: (data: Partial<Pick<SimulationState, 'waterColumnDisplacement' | 'chamberPressure' | 'turbineRPM' | 'instantPower' | 'currentPhase' | 'turbineAngle'>>) => void
  reset: () => void
}

const initialState = {
  isPlaying: true,
  waveAmplitude: 1.5,
  waveFrequency: 0.6,
  speedMultiplier: 1.0,
  time: 0,
  waterColumnDisplacement: 0,
  chamberPressure: 0,
  turbineRPM: 0,
  instantPower: 0,
  currentPhase: 'crest' as Phase,
  turbineAngle: 0,
}

export const useSimulationStore = create<SimulationState>((set) => ({
  ...initialState,
  setPlaying: (v) => set({ isPlaying: v }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setWaveAmplitude: (v) => set({ waveAmplitude: v }),
  setWaveFrequency: (v) => set({ waveFrequency: v }),
  setSpeedMultiplier: (v) => set({ speedMultiplier: v }),
  setTime: (v) => set({ time: v }),
  incrementTime: (dt) => set((s) => ({ time: s.time + dt })),
  setSimulationData: (data) => set(data),
  reset: () => set(initialState),
}))
