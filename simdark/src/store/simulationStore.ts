import { create } from 'zustand';
import type { Particle, SceneType, SimulationParams, SimulationStatistics } from '../utils/physics';
import { createParticles } from '../utils/particles';

type SimulationStatus = 'idle' | 'running' | 'paused';

interface SimulationState {
  particles: Particle[];
  status: SimulationStatus;
  params: SimulationParams;
  activeScene: SceneType;
  statistics: SimulationStatistics;
  showTheoryPanel: boolean;
  showControlPanel: boolean;
  showDensityProfile: boolean;
  stepsPerFrame: number;
  simulationTime: number;
  frameCount: number;
}

interface SimulationActions {
  setParams: (params: Partial<SimulationParams>) => void;
  setActiveScene: (scene: SceneType) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setParticles: (particles: Particle[]) => void;
  setStatistics: (stats: SimulationStatistics) => void;
  toggleTheoryPanel: () => void;
  toggleControlPanel: () => void;
  toggleDensityProfile: () => void;
  incrementTime: (dt: number) => void;
  incrementFrame: () => void;
  setStepsPerFrame: (steps: number) => void;
}

const defaultParams: SimulationParams = {
  N: 500,
  G: 2.0,
  softening: 2.0,
  dt: 0.01,
  initialRadius: 150,
};

const defaultStatistics: SimulationStatistics = {
  time: 0,
  kineticEnergy: 0,
  potentialEnergy: 0,
  totalEnergy: 0,
  avgDensity: 0,
  maxLocalDensity: 0,
  centerOfMassX: 0,
  centerOfMassY: 0,
};

function initParticles(params: SimulationParams, scene: SceneType): Particle[] {
  return createParticles(scene, params.N, params.initialRadius);
}

export const useSimulationStore = create<SimulationState & SimulationActions>((set, get) => ({
  particles: initParticles(defaultParams, 'uniform'),
  status: 'idle',
  params: defaultParams,
  activeScene: 'uniform',
  statistics: defaultStatistics,
  showTheoryPanel: false,
  showControlPanel: true,
  showDensityProfile: false,
  stepsPerFrame: 3,
  simulationTime: 0,
  frameCount: 0,

  setParams: (newParams) => {
    const params = { ...get().params, ...newParams };
    set({ params });
  },

  setActiveScene: (scene) => {
    const { params } = get();
    const particles = initParticles(params, scene);
    set({
      activeScene: scene,
      particles,
      status: 'idle',
      simulationTime: 0,
      frameCount: 0,
      statistics: defaultStatistics,
    });
  },

  start: () => set({ status: 'running' }),

  pause: () => set({ status: 'paused' }),

  reset: () => {
    const { params, activeScene } = get();
    const particles = initParticles(params, activeScene);
    set({
      particles,
      status: 'idle',
      simulationTime: 0,
      frameCount: 0,
      statistics: defaultStatistics,
    });
  },

  setParticles: (particles) => set({ particles }),

  setStatistics: (statistics) => set({ statistics }),

  toggleTheoryPanel: () => set((s) => ({ showTheoryPanel: !s.showTheoryPanel })),
  toggleControlPanel: () => set((s) => ({ showControlPanel: !s.showControlPanel })),
  toggleDensityProfile: () => set((s) => ({ showDensityProfile: !s.showDensityProfile })),

  incrementTime: (dt) => set((s) => ({ simulationTime: s.simulationTime + dt })),
  incrementFrame: () => set((s) => ({ frameCount: s.frameCount + 1 })),
  setStepsPerFrame: (steps) => set({ stepsPerFrame: steps }),
}));
