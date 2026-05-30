export interface PlanetState {
  x: number;
  y: number;
  angle: number;
  velocity: number;
  radius: number;
  orbitRadius: number;
}

export interface TransitData {
  isTransiting: boolean;
  transitProgress: number;
  shadowX: number;
  shadowY: number;
  shadowSize: number;
  entryTime: number;
  exitTime: number;
}

export interface AnimationState {
  venus: PlanetState;
  earth: PlanetState;
  sun: { x: number; y: number; radius: number };
  transit: TransitData;
  time: number;
  trajectoryPoints: { x: number; y: number }[];
}

export type KnowledgeCategory = 'math' | 'physics' | 'astronomy';

export interface KnowledgeDetail {
  principle: string;
  formula?: string;
  diagram?: string;
  example?: string;
}

export interface KnowledgePoint {
  id: string;
  category: KnowledgeCategory;
  title: string;
  summary: string;
  details: KnowledgeDetail;
}

export interface ControlState {
  isPlaying: boolean;
  speed: number;
  viewScale: number;
  showOrbits: boolean;
  showTrajectory: boolean;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
}
