import { create } from 'zustand';
import { SleepStageId, SleepStage, BrainWaveConfig } from '../types/sleep';
import { sleepStages, totalCycleTime } from '../data/sleepData';

interface SleepStore {
  isPlaying: boolean;
  currentStageId: SleepStageId;
  currentTime: number;
  speed: number;
  currentStage: SleepStage;
  currentBrainWaves: BrainWaveConfig;

  togglePlay: () => void;
  setSpeed: (speed: number) => void;
  setCurrentStage: (stageId: SleepStageId) => void;
  updateTime: (deltaTime: number) => void;
  reset: () => void;
}

const getStageByTime = (time: number): SleepStage => {
  const cycleTime = time % totalCycleTime;
  let accumulatedTime = 0;

  for (const stage of sleepStages) {
    if (cycleTime >= accumulatedTime && cycleTime < accumulatedTime + stage.duration) {
      return stage;
    }
    accumulatedTime += stage.duration;
  }

  return sleepStages[0];
};

export const useSleepStore = create<SleepStore>((set, get) => ({
  isPlaying: false,
  currentStageId: 'wake',
  currentTime: 0,
  speed: 1,
  currentStage: sleepStages[0],
  currentBrainWaves: sleepStages[0].brainWaves,

  togglePlay: () =>
    set((state) => ({
      isPlaying: !state.isPlaying,
    })),

  setSpeed: (speed: number) =>
    set(() => ({
      speed,
    })),

  setCurrentStage: (stageId: SleepStageId) => {
    const stage = sleepStages.find((s) => s.id === stageId);
    if (stage) {
      const startTime = sleepStages
        .slice(0, sleepStages.findIndex((s) => s.id === stageId))
        .reduce((sum, s) => sum + s.duration, 0);

      set(() => ({
        currentStageId: stageId,
        currentStage: stage,
        currentBrainWaves: stage.brainWaves,
        currentTime: startTime,
      }));
    }
  },

  updateTime: (deltaTime: number) => {
    const { currentTime, speed } = get();
    const newTime = currentTime + deltaTime * speed;
    const newStage = getStageByTime(newTime);

    set((state) => ({
      currentTime: newTime,
      currentStageId: newStage.id,
      currentStage: newStage,
      currentBrainWaves: newStage.brainWaves,
    }));
  },

  reset: () =>
    set(() => ({
      isPlaying: false,
      currentStageId: 'wake',
      currentTime: 0,
      currentStage: sleepStages[0],
      currentBrainWaves: sleepStages[0].brainWaves,
    })),
}));
