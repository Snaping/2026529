export interface OzoneGridCell {
  lat: number;
  lon: number;
  value: number;
}

export interface OzoneStats {
  minConcentration: number;
  maxConcentration: number;
  avgConcentration: number;
  holeArea: number;
  belowThreshold: number;
}

export interface OzoneDataPoint {
  year: number;
  month: number;
  grid: OzoneGridCell[][];
  stats: OzoneStats;
}

export interface PredictionParams {
  startYear: number;
  endYear: number;
  cfcEmissionRate: number;
  temperatureFactor: number;
  circulationFactor: number;
  recoveryEffort: number;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface PredictionResult {
  year: number;
  predicted: OzoneDataPoint;
  confidence: number;
  riskLevel: RiskLevel;
}

export interface HistoricalEvent {
  year: number;
  event: string;
  type: 'policy' | 'milestone' | 'scientific';
}

export const COLOR_SCALE = [
  { value: 100, color: '#7c2d12' },
  { value: 150, color: '#dc2626' },
  { value: 200, color: '#f97316' },
  { value: 250, color: '#eab308' },
  { value: 300, color: '#22c55e' },
  { value: 350, color: '#06b6d4' },
  { value: 400, color: '#2563eb' },
  { value: 500, color: '#1e1b4b' },
];

export const THRESHOLD_DU = 220;
export const START_YEAR = 1979;
export const END_YEAR = 2023;
