import { create } from 'zustand';
import type { AnimationState, PulsarParams, PulsarData, SpectrumData } from '../types/astronomy';
import { generatePulsarData } from '../utils/astronomy/pulsar';

interface PulsarState {
  timeSeries: number[];
  timeStamps: number[];
  spectrum: SpectrumData;
  foldedData: number[][];
  phase: number[];
}

interface AppState {
  animationState: AnimationState;
  pulsarParams: PulsarParams;
  pulsarData: PulsarState;
  activePhenomenon: string | null;
  searchQuery: string;
  selectedCategory: string | null;
}

interface AppActions {
  setIsPlaying: (isPlaying: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCurrentTime: (time: number) => void;
  setIsFullscreen: (isFullscreen: boolean) => void;
  togglePlayPause: () => void;
  toggleAnimation: () => void;
  resetAnimation: () => void;
  setPulsarParam: <K extends keyof PulsarParams>(key: K, value: PulsarParams[K]) => void;
  setPulsarParams: (params: Partial<PulsarParams>) => void;
  generatePulsarData: () => void;
  setActivePhenomenon: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
}

const defaultPulsarParams: PulsarParams = {
  period: 1.0,
  pulseWidth: 0.05,
  dispersionMeasure: 50,
  noiseLevel: 0.2,
  beamAngle: 10,
  rotationSpeed: 1.0
};

const defaultPulsarData: PulsarState = {
  timeSeries: [],
  timeStamps: [],
  spectrum: {
    frequencies: [],
    magnitudes: [],
    peakFrequency: 0
  },
  foldedData: [],
  phase: []
};

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  animationState: {
    isPlaying: true,
    playbackSpeed: 1.0,
    currentTime: 0,
    duration: 10,
    isFullscreen: false
  },
  pulsarParams: defaultPulsarParams,
  pulsarData: defaultPulsarData,
  activePhenomenon: null,
  searchQuery: '',
  selectedCategory: null,

  setIsPlaying: (isPlaying) =>
    set((state) => ({
      animationState: { ...state.animationState, isPlaying }
    })),

  setPlaybackSpeed: (playbackSpeed) =>
    set((state) => ({
      animationState: { ...state.animationState, playbackSpeed }
    })),

  setCurrentTime: (currentTime) =>
    set((state) => ({
      animationState: { ...state.animationState, currentTime }
    })),

  setIsFullscreen: (isFullscreen) =>
    set((state) => ({
      animationState: { ...state.animationState, isFullscreen }
    })),

  togglePlayPause: () =>
    set((state) => ({
      animationState: { ...state.animationState, isPlaying: !state.animationState.isPlaying }
    })),

  toggleAnimation: () =>
    set((state) => ({
      animationState: { ...state.animationState, isPlaying: !state.animationState.isPlaying }
    })),

  resetAnimation: () =>
    set((state) => ({
      animationState: { ...state.animationState, currentTime: 0, isPlaying: true }
    })),

  setPulsarParam: (key, value) =>
    set((state) => ({
      pulsarParams: { ...state.pulsarParams, [key]: value }
    })),

  setPulsarParams: (params) =>
    set((state) => ({
      pulsarParams: { ...state.pulsarParams, ...params }
    })),

  generatePulsarData: () => {
    const { pulsarParams } = get();
    const data = generatePulsarData(pulsarParams, 10, 1000);
    
    let peakFrequency = 0;
    let peakValue = 0;
    for (let i = 1; i < data.frequencies.length - 1; i++) {
      if (data.spectrum[i] > peakValue && data.spectrum[i] > data.spectrum[i - 1] && data.spectrum[i] > data.spectrum[i + 1]) {
        peakValue = data.spectrum[i];
        peakFrequency = data.frequencies[i];
      }
    }
    
    set({
      pulsarData: {
        timeSeries: data.timeSeries,
        timeStamps: data.timeStamps,
        spectrum: {
          frequencies: data.frequencies,
          magnitudes: data.spectrum,
          peakFrequency
        },
        foldedData: data.foldedData,
        phase: data.foldedPhase
      }
    });
  },

  setActivePhenomenon: (id) =>
    set({ activePhenomenon: id }),

  setSearchQuery: (searchQuery) =>
    set({ searchQuery }),

  setSelectedCategory: (selectedCategory) =>
    set({ selectedCategory })
}));
