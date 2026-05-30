import { create } from 'zustand';
import { Genotype, Trait, ExperimentResult, TRAITS, AnimationState } from '../types';
import { performCross } from '../utils/genetics';

interface ExperimentState {
  experimentType: 'monohybrid' | 'dihybrid';
  selectedTrait: Trait;
  parent1Genotype: Genotype;
  parent2Genotype: Genotype;
  result: ExperimentResult | null;
  animation: AnimationState;
  showComparison: boolean;
  
  setExperimentType: (type: 'monohybrid' | 'dihybrid') => void;
  setSelectedTrait: (trait: Trait) => void;
  setParent1Genotype: (genotype: Genotype) => void;
  setParent2Genotype: (genotype: Genotype) => void;
  runExperiment: () => void;
  resetExperiment: () => void;
  
  startAnimation: () => void;
  pauseAnimation: () => void;
  resetAnimation: () => void;
  setAnimationSpeed: (speed: number) => void;
  setCurrentStep: (step: number) => void;
  fillCell: (cellKey: string) => void;
  setShowGametes: (show: boolean) => void;
  toggleComparison: () => void;
}

const initialParent1: Genotype = { alleles: ['T', 't'] };
const initialParent2: Genotype = { alleles: ['T', 't'] };

export const useExperimentStore = create<ExperimentState>((set, get) => ({
  experimentType: 'monohybrid',
  selectedTrait: TRAITS[0],
  parent1Genotype: initialParent1,
  parent2Genotype: initialParent2,
  result: null,
  animation: {
    isPlaying: false,
    currentStep: 0,
    speed: 1,
    showGametes: false,
    filledCells: new Set<string>(),
  },
  showComparison: false,

  setExperimentType: (type) => {
    set({ experimentType: type });
    get().resetExperiment();
  },

  setSelectedTrait: (trait) => {
    set({ selectedTrait: trait });
    if (get().result) {
      get().runExperiment();
    }
  },

  setParent1Genotype: (genotype) => {
    set({ parent1Genotype: genotype });
    if (get().result) {
      get().runExperiment();
    }
  },

  setParent2Genotype: (genotype) => {
    set({ parent2Genotype: genotype });
    if (get().result) {
      get().runExperiment();
    }
  },

  runExperiment: () => {
    const { parent1Genotype, parent2Genotype, selectedTrait } = get();
    const result = performCross(parent1Genotype, parent2Genotype, selectedTrait);
    set({ result });
    get().resetAnimation();
  },

  resetExperiment: () => {
    const { experimentType, selectedTrait } = get();
    
    if (experimentType === 'monohybrid') {
      set({
        parent1Genotype: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
        parent2Genotype: { alleles: [selectedTrait.dominantAllele, selectedTrait.recessiveAllele] },
        result: null,
      });
    } else {
      const secondTrait = TRAITS[1];
      set({
        parent1Genotype: { 
          alleles: [
            selectedTrait.dominantAllele + secondTrait.dominantAllele,
            selectedTrait.recessiveAllele + secondTrait.recessiveAllele
          ] 
        },
        parent2Genotype: { 
          alleles: [
            selectedTrait.dominantAllele + secondTrait.dominantAllele,
            selectedTrait.recessiveAllele + secondTrait.recessiveAllele
          ] 
        },
        result: null,
      });
    }
    get().resetAnimation();
  },

  startAnimation: () => {
    set((state) => ({
      animation: { ...state.animation, isPlaying: true }
    }));
  },

  pauseAnimation: () => {
    set((state) => ({
      animation: { ...state.animation, isPlaying: false }
    }));
  },

  resetAnimation: () => {
    set((state) => ({
      animation: {
        ...state.animation,
        isPlaying: false,
        currentStep: 0,
        filledCells: new Set<string>(),
        showGametes: false,
      }
    }));
  },

  setAnimationSpeed: (speed) => {
    set((state) => ({
      animation: { ...state.animation, speed }
    }));
  },

  setCurrentStep: (step) => {
    set((state) => ({
      animation: { ...state.animation, currentStep: step }
    }));
  },

  fillCell: (cellKey) => {
    set((state) => {
      const newFilledCells = new Set(state.animation.filledCells);
      newFilledCells.add(cellKey);
      return {
        animation: { ...state.animation, filledCells: newFilledCells }
      };
    });
  },

  setShowGametes: (show) => {
    set((state) => ({
      animation: { ...state.animation, showGametes: show }
    }));
  },

  toggleComparison: () => {
    set((state) => ({ showComparison: !state.showComparison }));
  },
}));
