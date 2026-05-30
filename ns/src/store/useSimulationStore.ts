import { create } from 'zustand';
import type { MagnetConfig, SimulationParams, MagnetType, Vector2D } from '@/types/magnetic';

interface SimulationState {
  magnet: MagnetConfig;
  params: SimulationParams;
  compassPosition: Vector2D;
  isPlaying: boolean;
  animationProgress: number;
  setMagnetType: (type: MagnetType) => void;
  setMagnetRotation: (rotation: number) => void;
  setMagnetStrength: (strength: number) => void;
  setFieldLineDensity: (density: number) => void;
  setParticleCount: (count: number) => void;
  setAnimationSpeed: (speed: number) => void;
  toggleFieldLines: () => void;
  toggleParticles: () => void;
  toggleHeatmap: () => void;
  toggleCompass: () => void;
  setLineOpacity: (opacity: number) => void;
  setParticleOpacity: (opacity: number) => void;
  setHeatmapOpacity: (opacity: number) => void;
  setCompassPosition: (pos: Vector2D) => void;
  togglePlay: () => void;
  setAnimationProgress: (progress: number) => void;
  resetSimulation: () => void;
}

const defaultMagnet: MagnetConfig = {
  type: 'bar',
  position: { x: 0, y: 0 },
  rotation: 0,
  strength: 1e11,
  size: { width: 40, height: 160 },
  poleSeparation: 140
};

const defaultParams: SimulationParams = {
  fieldLineDensity: 12,
  particleCount: 200,
  animationSpeed: 1,
  showFieldLines: true,
  showParticles: true,
  showHeatmap: false,
  showCompass: false,
  lineOpacity: 0.7,
  particleOpacity: 0.8,
  heatmapOpacity: 0.4
};

export const useSimulationStore = create<SimulationState>((set) => ({
  magnet: defaultMagnet,
  params: defaultParams,
  compassPosition: { x: 300, y: 200 },
  isPlaying: true,
  animationProgress: 0,

  setMagnetType: (type) => set((state) => ({
    magnet: {
      ...state.magnet,
      type,
      poleSeparation: type === 'bar' ? 140 : 120,
      size: type === 'bar' ? { width: 40, height: 160 } : { width: 100, height: 120 }
    },
    animationProgress: 0
  })),

  setMagnetRotation: (rotation) => set((state) => ({
    magnet: { ...state.magnet, rotation }
  })),

  setMagnetStrength: (strength) => set((state) => ({
    magnet: { ...state.magnet, strength }
  })),

  setFieldLineDensity: (fieldLineDensity) => set((state) => ({
    params: { ...state.params, fieldLineDensity },
    animationProgress: 0
  })),

  setParticleCount: (particleCount) => set((state) => ({
    params: { ...state.params, particleCount }
  })),

  setAnimationSpeed: (animationSpeed) => set((state) => ({
    params: { ...state.params, animationSpeed }
  })),

  toggleFieldLines: () => set((state) => ({
    params: { ...state.params, showFieldLines: !state.params.showFieldLines }
  })),

  toggleParticles: () => set((state) => ({
    params: { ...state.params, showParticles: !state.params.showParticles }
  })),

  toggleHeatmap: () => set((state) => ({
    params: { ...state.params, showHeatmap: !state.params.showHeatmap }
  })),

  toggleCompass: () => set((state) => ({
    params: { ...state.params, showCompass: !state.params.showCompass }
  })),

  setLineOpacity: (lineOpacity) => set((state) => ({
    params: { ...state.params, lineOpacity }
  })),

  setParticleOpacity: (particleOpacity) => set((state) => ({
    params: { ...state.params, particleOpacity }
  })),

  setHeatmapOpacity: (heatmapOpacity) => set((state) => ({
    params: { ...state.params, heatmapOpacity }
  })),

  setCompassPosition: (compassPosition) => set({ compassPosition }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setAnimationProgress: (animationProgress) => set({ animationProgress }),

  resetSimulation: () => set({
    magnet: defaultMagnet,
    params: defaultParams,
    animationProgress: 0
  })
}));
