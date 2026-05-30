import { create } from 'zustand'

export type ColorTheme = 'neon' | 'ocean' | 'sunset' | 'aurora'

interface HilbertState {
  order: number
  speed: number
  isPlaying: boolean
  progress: number
  colorTheme: ColorTheme
  setOrder: (order: number) => void
  setSpeed: (speed: number) => void
  setPlaying: (playing: boolean) => void
  setProgress: (progress: number) => void
  setColorTheme: (theme: ColorTheme) => void
  reset: () => void
}

export const useHilbertStore = create<HilbertState>((set) => ({
  order: 4,
  speed: 5,
  isPlaying: false,
  progress: 0,
  colorTheme: 'neon',
  setOrder: (order) => set({ order, progress: 0, isPlaying: false }),
  setSpeed: (speed) => set({ speed }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setProgress: (progress) => set({ progress }),
  setColorTheme: (colorTheme) => set({ colorTheme }),
  reset: () => set({ progress: 0, isPlaying: false }),
}))

export const COLOR_THEMES: Record<ColorTheme, { label: string; colors: [number, number, number, number] }> = {
  neon: { label: '霓虹', colors: [180, 330, 100, 80] },
  ocean: { label: '深海', colors: [200, 260, 80, 60] },
  sunset: { label: '落日', colors: [0, 60, 90, 70] },
  aurora: { label: '极光', colors: [120, 300, 85, 75] },
}
