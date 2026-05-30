
export interface Organism {
  name: string;
  emoji: string;
  description: string;
}

export interface TrophicLevel {
  id: number;
  name: string;
  chineseName: string;
  energy: number;
  organisms: Organism[];
  color: string;
  description: string;
  energyPercent: number;
}

export interface EvolutionPeriod {
  id: number;
  periodName: string;
  timeRange: string;
  description: string;
  keyEvents: string[];
  foodChain: string[];
  era: string;
}

export interface EnergyParticle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  opacity: number;
  size: number;
}

export interface AnimationState {
  isPlaying: boolean;
  speed: number;
  currentPeriod: number;
}

export type EcosystemType = 'marine' | 'forest' | 'grassland' | 'desert';
