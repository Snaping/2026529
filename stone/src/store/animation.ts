import { create } from 'zustand'

interface AnimationStore {
  currentStage: number
  isPlaying: boolean
  playbackSpeed: number
  totalStages: number
  setStage: (stage: number) => void
  nextStage: () => void
  prevStage: () => void
  togglePlay: () => void
  play: () => void
  pause: () => void
  reset: () => void
  setSpeed: (speed: number) => void
  setTotalStages: (total: number) => void
}

export const useFossilStore = create<AnimationStore>()((set, get) => ({
  currentStage: 0,
  isPlaying: false,
  playbackSpeed: 1,
  totalStages: 6,
  setStage: (stage) => set({ currentStage: stage }),
  nextStage: () => {
    const { currentStage, totalStages } = get()
    if (currentStage < totalStages - 1) {
      set({ currentStage: currentStage + 1 })
    } else {
      set({ isPlaying: false })
    }
  },
  prevStage: () => {
    const { currentStage } = get()
    if (currentStage > 0) {
      set({ currentStage: currentStage - 1 })
    }
  },
  togglePlay: () => {
    const { isPlaying } = get()
    set({ isPlaying: !isPlaying })
  },
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  reset: () => set({ currentStage: 0, isPlaying: false }),
  setSpeed: (speed) => set({ playbackSpeed: speed }),
  setTotalStages: (total) => set({ totalStages: total }),
}))

export const useJadeStore = create<AnimationStore>()((set, get) => ({
  currentStage: 0,
  isPlaying: false,
  playbackSpeed: 1,
  totalStages: 5,
  setStage: (stage) => set({ currentStage: stage }),
  nextStage: () => {
    const { currentStage, totalStages } = get()
    if (currentStage < totalStages - 1) {
      set({ currentStage: currentStage + 1 })
    } else {
      set({ isPlaying: false })
    }
  },
  prevStage: () => {
    const { currentStage } = get()
    if (currentStage > 0) {
      set({ currentStage: currentStage - 1 })
    }
  },
  togglePlay: () => {
    const { isPlaying } = get()
    set({ isPlaying: !isPlaying })
  },
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  reset: () => set({ currentStage: 0, isPlaying: false }),
  setSpeed: (speed) => set({ playbackSpeed: speed }),
  setTotalStages: (total) => set({ totalStages: total }),
}))
