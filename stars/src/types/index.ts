export interface SupernovaType {
  id: string;
  name: string;
  chineseName: string;
  description: string;
  progenitorStar: string;
  mechanism: string;
  peakLuminosity: string;
  duration: string;
  spectrum: string;
  remnants: string;
  color: {
    core: string;
    shockwave: string;
    ejecta: string;
  };
  particleCount: {
    core: number;
    shockwave: number;
    ejecta: number;
  };
}

export interface AstronomyTopic {
  id: string;
  title: string;
  category: 'mechanism' | 'phenomenon' | 'significance' | 'history' | 'remnant' | 'reaction';
  content: string;
  keyPoints: string[];
  relatedTopics: string[];
  imageHint?: string;
}

export type AnimationPhase = 'collapse' | 'bounce' | 'ejecta' | 'remnant';

export interface AnimationState {
  isPlaying: boolean;
  speed: number;
  currentPhase: AnimationPhase;
  progress: number;
  selectedType: string;
}

export interface ParticleData {
  position: Float32Array;
  velocity: Float32Array;
  color: Float32Array;
  size: Float32Array;
  alpha: Float32Array;
}
