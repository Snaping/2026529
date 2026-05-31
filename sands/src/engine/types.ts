export enum CellState {
  DESERT = 'desert',
  SEMI_DESERT = 'semi',
  GRASSLAND = 'grass',
  FOREST = 'forest',
  WATER = 'water',
  CITY = 'city',
}

export interface Cell {
  state: CellState;
  vegetation: number;
  erosion: number;
  moisture: number;
  elevation: number;
}

export interface EnvParams {
  precipitation: number;
  temperature: number;
  windSpeed: number;
  humanActivity: number;
}

export interface GreenStrategy {
  treePlanting: number;
  sandControl: number;
  waterSupplement: number;
}

export interface SimulationStats {
  generation: number;
  vegetationRate: number;
  erosionRate: number;
  desertArea: number;
  greenArea: number;
  waterArea: number;
  population: number;
  carbonSequestration: number;
}

export interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  gridSize: number;
  initialGrid: CellState[][];
  defaultParams: EnvParams;
  defaultStrategy: GreenStrategy;
}

export type StatsHistory = SimulationStats[];
