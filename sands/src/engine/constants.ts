import { CellState } from './types';

export const GRID_SIZE = 50;

export const CELL_COLORS: Record<CellState, string> = {
  [CellState.DESERT]: '#F4E4BC',
  [CellState.SEMI_DESERT]: '#D4C4A0',
  [CellState.GRASSLAND]: '#81C784',
  [CellState.FOREST]: '#388E3C',
  [CellState.WATER]: '#4FC3F7',
  [CellState.CITY]: '#78909C',
};

export const CELL_LABELS: Record<CellState, string> = {
  [CellState.DESERT]: '沙漠',
  [CellState.SEMI_DESERT]: '半沙漠',
  [CellState.GRASSLAND]: '草原',
  [CellState.FOREST]: '森林',
  [CellState.WATER]: '水体',
  [CellState.CITY]: '城市',
};

export const STATE_THRESHOLDS = {
  FOREST: 70,
  GRASSLAND: 40,
  SEMI_DESERT: 20,
};

export const DEFAULT_PARAMS = {
  precipitation: 100,
  temperature: 15,
  windSpeed: 5,
  humanActivity: 5,
};

export const DEFAULT_STRATEGY = {
  treePlanting: 0,
  sandControl: 0,
  waterSupplement: 0,
};

export const NEIGHBOR_DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],          [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export const COLORS = {
  sand: '#E8D4A8',
  sandDark: '#8B6914',
  grass: '#4CAF50',
  forest: '#2E7D32',
  water: '#4FC3F7',
  city: '#78909C',
  accent: '#4CAF50',
  accentDark: '#2E7D32',
  text: '#3E2723',
  textLight: '#6D4C41',
  bg: '#FAF3E0',
  bgDark: '#D7CCC8',
};
