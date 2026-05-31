export interface KeySignature {
  id: string;
  major: string;
  minor: string;
  majorEn: string;
  minorEn: string;
  sharps: number;
  flats: number;
  sharpNotes: string[];
  flatNotes: string[];
  scale: string[];
  minorScale: string[];
  position: number;
  color: string;
}

export interface LearningRecord {
  id: string;
  keyName: string;
  keyId: string;
  timestamp: number;
  duration: number;
  viewCount: number;
  mastery: number;
}

export interface LearningHistory {
  records: LearningRecord[];
  totalVisitTime: number;
  totalKeysLearned: number;
  lastVisit: number;
}

export interface KnowledgePoint {
  id: string;
  title: string;
  category: 'theory' | 'scale' | 'chord' | 'history';
  content: string;
  examples: string[];
  relatedKeys: string[];
  difficulty: 1 | 2 | 3;
  animation?: {
    type: 'scale' | 'chord' | 'circle';
    subType: string;
    keyName?: string;
  };
}

export interface CategoryInfo {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type ViewMode = 'major' | 'minor' | 'both';
