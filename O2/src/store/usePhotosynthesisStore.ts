import { create } from 'zustand';
import type { Particle, AnimationState, ReactionStage, TimeOfDay, OxygenDataPoint } from '../types/photosynthesis';

interface PhotosynthesisStore {
  animation: AnimationState;
  particles: Particle[];
  oxygenHistory: OxygenDataPoint[];
  activeEquationId: string | null;
  showLabels: boolean;
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
  toggleDayNight: () => void;
  setTimeOfDay: (time: TimeOfDay) => void;
  setStage: (stage: ReactionStage) => void;
  updateLevels: (levels: Partial<AnimationState>) => void;
  addParticle: (particle: Particle) => void;
  removeParticle: (id: string) => void;
  updateParticles: (particles: Particle[]) => void;
  addOxygenDataPoint: (point: OxygenDataPoint) => void;
  setActiveEquation: (id: string | null) => void;
  toggleLabels: () => void;
  resetAnimation: () => void;
}

const initialAnimationState: AnimationState = {
  isPlaying: true,
  speed: 1,
  timeOfDay: 'day',
  currentStage: 'both',
  oxygenLevel: 21,
  co2Level: 0.04,
  glucoseLevel: 0,
  atpLevel: 0,
};

export const usePhotosynthesisStore = create<PhotosynthesisStore>((set, get) => ({
  animation: initialAnimationState,
  particles: [],
  oxygenHistory: [],
  activeEquationId: 'overall',
  showLabels: true,

  togglePlay: () =>
    set((state) => ({
      animation: { ...state.animation, isPlaying: !state.animation.isPlaying },
    })),

  setSpeed: (speed: number) =>
    set((state) => ({
      animation: { ...state.animation, speed },
    })),

  toggleDayNight: () =>
    set((state) => ({
      animation: {
        ...state.animation,
        timeOfDay: state.animation.timeOfDay === 'day' ? 'night' : 'day',
      },
    })),

  setTimeOfDay: (time: TimeOfDay) =>
    set((state) => ({
      animation: { ...state.animation, timeOfDay: time },
    })),

  setStage: (stage: ReactionStage) =>
    set((state) => ({
      animation: { ...state.animation, currentStage: stage },
    })),

  updateLevels: (levels: Partial<AnimationState>) =>
    set((state) => ({
      animation: { ...state.animation, ...levels },
    })),

  addParticle: (particle: Particle) =>
    set((state) => {
      if (state.particles.length >= 150) return state;
      return { particles: [...state.particles, particle] };
    }),

  removeParticle: (id: string) =>
    set((state) => ({
      particles: state.particles.filter((p) => p.id !== id),
    })),

  updateParticles: (particles: Particle[]) => set({ particles }),

  addOxygenDataPoint: (point: OxygenDataPoint) =>
    set((state) => {
      const newHistory = [...state.oxygenHistory, point];
      if (newHistory.length > 120) {
        newHistory.shift();
      }
      return { oxygenHistory: newHistory };
    }),

  setActiveEquation: (id: string | null) => set({ activeEquationId: id }),

  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),

  resetAnimation: () =>
    set({
      animation: initialAnimationState,
      particles: [],
      oxygenHistory: [],
      activeEquationId: 'overall',
    }),
}));
