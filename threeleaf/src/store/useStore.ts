import { create } from 'zustand';
import { GEOLOGIC_PERIODS, getPeriodByYear } from '@/data/periods';
import { TRILOBITE_DATA } from '@/data/trilobites';
import { getEnvironmentAtYear } from '@/data/environment';
import { EnvironmentData, GeologicPeriod, TrilobiteMorphology } from '@/types';

interface AnimationStore {
  isPlaying: boolean;
  currentYear: number;
  speed: number;
  currentPeriod: GeologicPeriod | null;
  currentTrilobite: TrilobiteMorphology | null;
  nextTrilobite: TrilobiteMorphology | null;
  morphProgress: number;
  environmentData: EnvironmentData | null;
  showComparison: boolean;

  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setYear: (year: number) => void;
  setSpeed: (speed: number) => void;
  tick: (delta: number) => void;
  toggleComparison: () => void;
}

const START_YEAR = GEOLOGIC_PERIODS[0].startYear;
const END_YEAR = GEOLOGIC_PERIODS[GEOLOGIC_PERIODS.length - 1].endYear;

const getTrilobiteIndexByYear = (year: number): number => {
  const period = getPeriodByYear(year);
  if (!period) return 0;
  return TRILOBITE_DATA.findIndex(t => t.periodId === period.id);
};

export const useStore = create<AnimationStore>((set, get) => ({
  isPlaying: true,
  currentYear: START_YEAR,
  speed: 5,
  currentPeriod: getPeriodByYear(START_YEAR) || null,
  currentTrilobite: TRILOBITE_DATA[0],
  nextTrilobite: TRILOBITE_DATA[1],
  morphProgress: 0,
  environmentData: getEnvironmentAtYear(START_YEAR),
  showComparison: false,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setYear: (year: number) => {
    const clampedYear = Math.max(END_YEAR, Math.min(START_YEAR, year));
    const period = getPeriodByYear(clampedYear);
    const currentIndex = getTrilobiteIndexByYear(clampedYear);
    const currentTrilobite = TRILOBITE_DATA[currentIndex] || TRILOBITE_DATA[0];
    const nextTrilobite = TRILOBITE_DATA[currentIndex + 1] || TRILOBITE_DATA[TRILOBITE_DATA.length - 1];
    
    const periodStart = period?.startYear || START_YEAR;
    const periodEnd = period?.endYear || END_YEAR;
    const morphProgress = periodStart === periodEnd ? 0 : 
      (periodStart - clampedYear) / (periodStart - periodEnd);

    set({
      currentYear: clampedYear,
      currentPeriod: period || null,
      currentTrilobite,
      nextTrilobite,
      morphProgress,
      environmentData: getEnvironmentAtYear(clampedYear)
    });
  },

  setSpeed: (speed: number) => set({ speed: Math.max(1, Math.min(20, speed)) }),

  tick: (delta: number) => {
    const state = get();
    if (!state.isPlaying) return;

    const newYear = state.currentYear - delta * state.speed * 0.5;
    
    if (newYear <= END_YEAR) {
      set({ 
        currentYear: START_YEAR,
        isPlaying: false 
      });
      get().setYear(START_YEAR);
    } else {
      get().setYear(newYear);
    }
  },

  toggleComparison: () => set((state) => ({ showComparison: !state.showComparison }))
}));
