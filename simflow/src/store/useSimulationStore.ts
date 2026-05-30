import { create } from 'zustand';
import type { SimulationParams, ScenePreset, AnalysisData, VisualizationMode, MouseInteraction } from '@/types/fluid';
import { defaultParams, scenePresets } from '@/data/scenePresets';

interface SimulationState {
  params: SimulationParams;
  currentScene: ScenePreset;
  isRunning: boolean;
  analysisData: AnalysisData | null;
  visualizationMode: VisualizationMode;
  mouseInteraction: MouseInteraction;
  fps: number;
  particleCount: number;
  
  setParams: (params: Partial<SimulationParams>) => void;
  setCurrentScene: (scene: ScenePreset) => void;
  setIsRunning: (running: boolean) => void;
  setAnalysisData: (data: AnalysisData | null) => void;
  setVisualizationMode: (mode: VisualizationMode) => void;
  setMouseInteraction: (interaction: Partial<MouseInteraction>) => void;
  setFps: (fps: number) => void;
  setParticleCount: (count: number) => void;
  resetSimulation: () => void;
  toggleRunning: () => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  params: { ...defaultParams, ...scenePresets[0].params },
  currentScene: scenePresets[0],
  isRunning: true,
  analysisData: null,
  visualizationMode: 'particles',
  mouseInteraction: {
    position: { x: 0, y: 0, z: 0 },
    force: 50,
    radius: 1.5,
    active: false,
  },
  fps: 0,
  particleCount: scenePresets[0].params.particleCount || defaultParams.particleCount,

  setParams: (params) => set((state) => ({
    params: { ...state.params, ...params },
    particleCount: params.particleCount || state.particleCount,
  })),

  setCurrentScene: (scene) => set(() => ({
    currentScene: scene,
    params: { ...defaultParams, ...scene.params },
    particleCount: scene.params.particleCount || defaultParams.particleCount,
  })),

  setIsRunning: (running) => set({ isRunning: running }),

  setAnalysisData: (data) => set({ analysisData: data }),

  setVisualizationMode: (mode) => set({ visualizationMode: mode }),

  setMouseInteraction: (interaction) => set((state) => ({
    mouseInteraction: { ...state.mouseInteraction, ...interaction },
  })),

  setFps: (fps) => set({ fps }),

  setParticleCount: (count) => set({ particleCount: count }),

  resetSimulation: () => {
    const { currentScene } = get();
    set({
      params: { ...defaultParams, ...currentScene.params },
      particleCount: currentScene.params.particleCount || defaultParams.particleCount,
    });
  },

  toggleRunning: () => set((state) => ({ isRunning: !state.isRunning })),
}));
