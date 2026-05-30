export interface GeologicPeriod {
  id: string;
  name: string;
  nameCN: string;
  startYear: number;
  endYear: number;
  color: string;
  description: string;
}

export interface TrilobiteMorphology {
  periodId: string;
  speciesName: string;
  speciesCN: string;
  bodyLength: number;
  bodyWidth: number;
  cephalonShape: string;
  thoraxSegments: number;
  pygidiumSize: number;
  spineLength: number;
  eyeSize: number;
  svgPath: string;
  features: string[];
  evolutionReason: string;
}

export interface EnvironmentData {
  year: number;
  oxygenLevel: number;
  temperature: number;
  seaLevel: number;
  co2Level: number;
}

export interface AnimationState {
  isPlaying: boolean;
  currentYear: number;
  speed: number;
  currentPeriod: GeologicPeriod | null;
  currentTrilobite: TrilobiteMorphology | null;
  morphProgress: number;
}

export type AnimationAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'SET_YEAR'; year: number }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'TICK'; delta: number };
