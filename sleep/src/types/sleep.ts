export type SleepStageId = 'wake' | 'n1' | 'n2' | 'n3' | 'rem';

export interface BrainWaveConfig {
  delta: { amplitude: number; frequency: number };
  theta: { amplitude: number; frequency: number };
  alpha: { amplitude: number; frequency: number };
  beta: { amplitude: number; frequency: number };
}

export interface EyeMovementConfig {
  type: 'still' | 'slow' | 'rapid' | 'none';
  speed: number;
  range: number;
}

export interface DreamInfo {
  hasDreams: boolean;
  dreamType: string;
  characteristics: string[];
  analysis: string;
  psychologicalMeaning: string;
}

export interface TypicalDream {
  name: string;
  brief: string;
  icon: string;
  description: string;
  psychologicalAnalysis: string;
  commonScenarios: string[];
  emotionalTone: string;
  interpretation: string;
}

export interface SleepStage {
  id: SleepStageId;
  name: string;
  nameCn: string;
  duration: number;
  color: string;
  description: string;
  brainWaves: BrainWaveConfig;
  eyeMovement: EyeMovementConfig;
  dreamInfo: DreamInfo;
}

export interface PlayState {
  isPlaying: boolean;
  currentStage: SleepStageId;
  currentTime: number;
  cycleTime: number;
  speed: number;
}

export interface WavePoint {
  x: number;
  y: number;
  amplitude: number;
  frequency: number;
  phase: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
}
