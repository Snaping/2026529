import { create } from 'zustand';
import { OzoneDataPoint, PredictionParams, PredictionResult, START_YEAR, END_YEAR } from '@/types/ozone';
import { generateHistoricalData } from '@/utils/dataGenerator';
import { predictOzoneData, getDefaultPredictionParams } from '@/utils/prediction';

interface AppState {
  historicalData: OzoneDataPoint[];
  currentYear: number;
  isPlaying: boolean;
  playbackSpeed: number;
  showAnalysisPanel: boolean;
  showPredictionModal: boolean;
  predictionParams: PredictionParams;
  predictionResults: PredictionResult[];
  isPredicting: boolean;
  showPredictionOnMap: boolean;
  activeTab: 'overview' | 'trends' | 'prediction';

  loadHistoricalData: () => void;
  setCurrentYear: (year: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleAnalysisPanel: () => void;
  togglePredictionModal: () => void;
  setPredictionParams: (params: Partial<PredictionParams>) => void;
  runPrediction: () => void;
  setShowPredictionOnMap: (show: boolean) => void;
  setActiveTab: (tab: 'overview' | 'trends' | 'prediction') => void;
  getCurrentData: () => OzoneDataPoint | undefined;
}

export const useAppStore = create<AppState>((set, get) => ({
  historicalData: [],
  currentYear: START_YEAR,
  isPlaying: false,
  playbackSpeed: 1,
  showAnalysisPanel: false,
  showPredictionModal: false,
  predictionParams: getDefaultPredictionParams(),
  predictionResults: [],
  isPredicting: false,
  showPredictionOnMap: false,
  activeTab: 'overview',

  loadHistoricalData: () => {
    const data = generateHistoricalData();
    set({ historicalData: data });
  },

  setCurrentYear: (year: number) => {
    set({ currentYear: Math.max(START_YEAR, Math.min(END_YEAR + 50, year)) });
  },

  setIsPlaying: (playing: boolean) => set({ isPlaying: playing }),

  setPlaybackSpeed: (speed: number) => set({ playbackSpeed: speed }),

  toggleAnalysisPanel: () => set(state => ({ showAnalysisPanel: !state.showAnalysisPanel })),

  togglePredictionModal: () => set(state => ({ showPredictionModal: !state.showPredictionModal })),

  setPredictionParams: (params: Partial<PredictionParams>) => {
    set(state => ({
      predictionParams: { ...state.predictionParams, ...params }
    }));
  },

  runPrediction: () => {
    set({ isPredicting: true });
    setTimeout(() => {
      const { historicalData, predictionParams } = get();
      const results = predictOzoneData(historicalData, predictionParams);
      set({ predictionResults: results, isPredicting: false });
    }, 1000);
  },

  setShowPredictionOnMap: (show: boolean) => set({ showPredictionOnMap: show }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  getCurrentData: () => {
    const { historicalData, currentYear, predictionResults, showPredictionOnMap } = get();
    
    if (showPredictionOnMap && currentYear > END_YEAR) {
      const prediction = predictionResults.find(p => p.year === currentYear);
      return prediction?.predicted;
    }
    
    return historicalData.find(d => d.year === currentYear);
  },
}));
