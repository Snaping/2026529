import { create } from 'zustand';
import type { SceneState, SceneActions, CreatureState, HuntPhase, CameraMode } from '../types/scene';

const createInitialCreatures = (): CreatureState[] => [
  {
    id: 'smilodon-1',
    species: 'smilodon',
    position: [-15, 0, 5],
    rotation: [0, Math.PI / 4, 0, 1],
    animation: { current: 'idle', target: 'idle', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'idle',
    speed: 0,
    alertness: 100,
  },
  {
    id: 'horse-1',
    species: 'horse',
    position: [10, 0, -5],
    rotation: [0, Math.PI, 0, 1],
    animation: { current: 'graze', target: 'graze', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'graze',
    speed: 0,
    alertness: 50,
  },
  {
    id: 'horse-2',
    species: 'horse',
    position: [12, 0, -8],
    rotation: [0, Math.PI * 0.8, 0, 1],
    animation: { current: 'graze', target: 'graze', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'graze',
    speed: 0,
    alertness: 45,
  },
  {
    id: 'mammoth-1',
    species: 'mammoth',
    position: [20, 0, 10],
    rotation: [0, -Math.PI / 3, 0, 1],
    animation: { current: 'idle', target: 'idle', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'idle',
    speed: 0,
    alertness: 30,
  },
  {
    id: 'megatherium-1',
    species: 'megatherium',
    position: [-20, 0, -15],
    rotation: [0, Math.PI / 2, 0, 1],
    animation: { current: 'graze', target: 'graze', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'graze',
    speed: 0,
    alertness: 25,
  },
  {
    id: 'wolf-1',
    species: 'wolf',
    position: [5, 0, 15],
    rotation: [0, -Math.PI / 4, 0, 1],
    animation: { current: 'walk', target: 'walk', blendWeight: 1, speed: 1 },
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    behavior: 'walk',
    speed: 1.5,
    alertness: 80,
  },
];

const initialState: SceneState = {
  isPlaying: false,
  timeScale: 1,
  currentTime: 0,
  duration: 120,
  cameraMode: 'cinematic',
  creatures: createInitialCreatures(),
  selectedCreature: null,
  huntPhase: 'setup',
  huntSuccess: null,
  ambientTemperature: 18,
  timeOfDay: 0.75,
};

export const useSceneStore = create<SceneState & SceneActions>((set, get) => ({
  ...initialState,

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setTimeScale: (scale) => set({ timeScale: Math.max(0.25, Math.min(4, scale)) }),

  setCameraMode: (mode: CameraMode) => set({ cameraMode: mode }),

  selectCreature: (id) => set({ selectedCreature: id }),

  updateCreature: (id, updates) =>
    set((state) => ({
      creatures: state.creatures.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  updateTime: (delta) =>
    set((state) => {
      const newTime = state.currentTime + delta * state.timeScale;
      const clampedTime = newTime > state.duration ? 0 : newTime;
      return { currentTime: clampedTime };
    }),

  setHuntPhase: (phase: HuntPhase) => set({ huntPhase: phase }),

  setHuntSuccess: (success: boolean) => set({ huntSuccess: success }),

  resetScene: () => {
    set({
      ...initialState,
      creatures: createInitialCreatures(),
      isPlaying: false,
      currentTime: 0,
      huntPhase: 'setup',
      huntSuccess: null,
    });
  },
}));
