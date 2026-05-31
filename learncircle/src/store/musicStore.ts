import { create } from 'zustand';
import { KeySignature, LearningHistory, LearningRecord, ViewMode } from '../types';
import { keySignatures } from '../data/keySignatures';
import { loadLearningHistory, saveLearningHistory, generateRecordId } from '../utils/storage';

interface MusicState {
  currentKey: KeySignature;
  rotation: number;
  viewMode: ViewMode;
  isAnimating: boolean;
  learningHistory: LearningHistory;
  currentRecordId: string | null;
  currentRecordStartTime: number;
  
  setCurrentKey: (key: KeySignature) => void;
  setRotation: (rotation: number) => void;
  rotateToKey: (key: KeySignature) => void;
  setViewMode: (mode: ViewMode) => void;
  setIsAnimating: (animating: boolean) => void;
  
  startLearningRecord: (keyId: string, keyName: string) => void;
  endLearningRecord: () => void;
  updateMastery: (keyId: string, mastery: number) => void;
  clearHistory: () => void;
  loadHistory: () => void;
}

export const useMusicStore = create<MusicState>((set, get) => ({
  currentKey: keySignatures[0],
  rotation: 0,
  viewMode: 'both',
  isAnimating: false,
  learningHistory: loadLearningHistory(),
  currentRecordId: null,
  currentRecordStartTime: 0,

  setCurrentKey: (key: KeySignature) => {
    set({ currentKey: key });
  },

  setRotation: (rotation: number) => {
    set({ rotation });
  },

  rotateToKey: (key: KeySignature) => {
    const currentRot = get().rotation;
    const targetRot = key.position;
    
    let delta = targetRot - currentRot;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    
    set({ 
      rotation: currentRot + delta,
      currentKey: key,
      isAnimating: true,
    });
    
    setTimeout(() => {
      set({ isAnimating: false });
    }, 800);
    
    get().endLearningRecord();
    get().startLearningRecord(key.id, key.major);
  },

  setViewMode: (mode: ViewMode) => {
    set({ viewMode: mode });
  },

  setIsAnimating: (animating: boolean) => {
    set({ isAnimating: animating });
  },

  startLearningRecord: (keyId: string, keyName: string) => {
    const now = Date.now();
    const recordId = generateRecordId();
    
    const newRecord: LearningRecord = {
      id: recordId,
      keyName,
      keyId,
      timestamp: now,
      duration: 0,
      viewCount: 1,
      mastery: 0,
    };
    
    set((state) => {
      const existingRecords = state.learningHistory.records;
      const existingIndex = existingRecords.findIndex(r => r.keyId === keyId);
      
      let updatedRecords;
      if (existingIndex >= 0) {
        updatedRecords = [...existingRecords];
        updatedRecords[existingIndex] = {
          ...updatedRecords[existingIndex],
          viewCount: updatedRecords[existingIndex].viewCount + 1,
          timestamp: now,
        };
      } else {
        updatedRecords = [...existingRecords, newRecord];
      }
      
      const uniqueKeys = new Set(updatedRecords.map(r => r.keyId));
      
      const updatedHistory = {
        ...state.learningHistory,
        records: updatedRecords,
        totalKeysLearned: uniqueKeys.size,
        lastVisit: now,
      };
      
      saveLearningHistory(updatedHistory);
      
      return {
        currentRecordId: recordId,
        currentRecordStartTime: now,
        learningHistory: updatedHistory,
      };
    });
  },

  endLearningRecord: () => {
    const { currentRecordId, currentRecordStartTime, learningHistory } = get();
    if (!currentRecordId || currentRecordStartTime === 0) return;
    
    const duration = Math.floor((Date.now() - currentRecordStartTime) / 1000);
    
    set((state) => {
      const updatedRecords = state.learningHistory.records.map(record => {
        if (record.id === currentRecordId || (record.keyId === state.currentKey.id && record.timestamp === currentRecordStartTime)) {
          return {
            ...record,
            duration: record.duration + duration,
            mastery: Math.min(100, record.mastery + Math.floor(duration / 10)),
          };
        }
        return record;
      });
      
      const updatedHistory = {
        ...state.learningHistory,
        records: updatedRecords,
        totalVisitTime: state.learningHistory.totalVisitTime + duration,
      };
      
      saveLearningHistory(updatedHistory);
      
      return {
        learningHistory: updatedHistory,
        currentRecordId: null,
        currentRecordStartTime: 0,
      };
    });
  },

  updateMastery: (keyId: string, mastery: number) => {
    set((state) => {
      const updatedRecords = state.learningHistory.records.map(record => {
        if (record.keyId === keyId) {
          return { ...record, mastery: Math.min(100, Math.max(0, mastery)) };
        }
        return record;
      });
      
      const updatedHistory = {
        ...state.learningHistory,
        records: updatedRecords,
      };
      
      saveLearningHistory(updatedHistory);
      
      return { learningHistory: updatedHistory };
    });
  },

  clearHistory: () => {
    const emptyHistory: LearningHistory = {
      records: [],
      totalVisitTime: 0,
      totalKeysLearned: 0,
      lastVisit: Date.now(),
    };
    saveLearningHistory(emptyHistory);
    set({ learningHistory: emptyHistory });
  },

  loadHistory: () => {
    const history = loadLearningHistory();
    set({ learningHistory: history });
  },
}));
