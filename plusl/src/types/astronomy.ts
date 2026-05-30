export type PhenomenonCategory = 'pulsar' | 'eclipse' | 'orbit' | 'lens';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Variable {
  symbol: string;
  name: string;
  unit: string;
}

export interface Formula {
  id: string;
  latex: string;
  description: string;
  variables?: Variable[];
}

export interface Diagram {
  id: string;
  type: 'schematic' | 'graph' | '3d';
  description: string;
  data?: unknown;
}

export interface Principle {
  id: string;
  title: string;
  content: string;
  formulas?: Formula[];
  diagrams?: Diagram[];
}

export interface Phenomenon {
  id: string;
  name: string;
  category: PhenomenonCategory;
  description: string;
  difficulty: Difficulty;
  previewImage: string;
  route: string;
  principles: Principle[];
}

export interface PulsarParams {
  period: number;
  pulseWidth: number;
  dispersionMeasure: number;
  noiseLevel: number;
  beamAngle: number;
  rotationSpeed: number;
}

export interface PulsarData {
  timeSeries: number[];
  timeStamps: number[];
  frequencies: number[];
  spectrum: number[];
  foldedData: number[][];
  foldedPhase: number[];
  phase: number[];
}

export interface SpectrumData {
  frequencies: number[];
  magnitudes: number[];
  peakFrequency: number;
}

export interface AnimationState {
  isPlaying: boolean;
  playbackSpeed: number;
  currentTime: number;
  duration: number;
  isFullscreen: boolean;
}

export interface OrbitalParams {
  semiMajorAxis: number;
  eccentricity: number;
  inclination: number;
  period: number;
  trueAnomaly: number;
}

export interface PlanetPosition {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface EclipseParams {
  sunRadius: number;
  moonRadius: number;
  earthRadius: number;
  sunMoonDistance: number;
  moonEarthDistance: number;
  eclipseType: 'total' | 'annular' | 'partial';
}

export interface LensParams {
  lensMass: number;
  sourceDistance: number;
  lensDistance: number;
  impactParameter: number;
}

export interface StarParticle {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

export interface SpectrumData {
  frequencies: number[];
  magnitudes: number[];
  peakFrequency: number;
}
