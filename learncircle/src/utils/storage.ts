import { LearningHistory, LearningRecord } from '../types';

const STORAGE_KEY = 'circle-of-fifths-history';

export const loadLearningHistory = (): LearningHistory => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load learning history:', error);
  }
  return {
    records: [],
    totalVisitTime: 0,
    totalKeysLearned: 0,
    lastVisit: Date.now(),
  };
};

export const saveLearningHistory = (history: LearningHistory): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save learning history:', error);
  }
};

export const exportLearningHistory = (): string => {
  const history = loadLearningHistory();
  return JSON.stringify(history, null, 2);
};

export const clearLearningHistory = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear learning history:', error);
  }
};

export const generateRecordId = (): string => {
  return `record-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}分${secs}秒`;
  }
  return `${secs}秒`;
};

export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${month}月${day}日 ${hours}:${minutes}`;
};

export const getDifficultyLabel = (difficulty: number): string => {
  switch (difficulty) {
    case 1:
      return '入门';
    case 2:
      return '进阶';
    case 3:
      return '高级';
    default:
      return '未知';
  }
};

export const getDifficultyColor = (difficulty: number): string => {
  switch (difficulty) {
    case 1:
      return '#10ac84';
    case 2:
      return '#feca57';
    case 3:
      return '#e94560';
    default:
      return '#888';
  }
};
