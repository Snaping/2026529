import { CellState, ScenarioConfig } from './types';
import { GRID_SIZE } from './constants';

function generateEmptyGrid(size: number, defaultState: CellState = CellState.DESERT): CellState[][] {
  return Array(size).fill(null).map(() => Array(size).fill(defaultState));
}

function addRandomWaterBodies(grid: CellState[][], count: number, minSize: number, maxSize: number): CellState[][] {
  const size = grid.length;
  const newGrid = grid.map(row => [...row]);
  
  for (let i = 0; i < count; i++) {
    const centerX = Math.floor(Math.random() * size);
    const centerY = Math.floor(Math.random() * size);
    const radius = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
    
    for (let x = Math.max(0, centerX - radius); x < Math.min(size, centerX + radius); x++) {
      for (let y = Math.max(0, centerY - radius); y < Math.min(size, centerY + radius); y++) {
        const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        if (dist < radius) {
          newGrid[x][y] = CellState.WATER;
        }
      }
    }
  }
  
  return newGrid;
}

function addRandomVegetation(
  grid: CellState[][], 
  density: number, 
  forestProb: number = 0.3
): CellState[][] {
  const size = grid.length;
  const newGrid = grid.map(row => [...row]);
  
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      if (newGrid[x][y] === CellState.DESERT && Math.random() < density) {
        newGrid[x][y] = Math.random() < forestProb ? CellState.FOREST : CellState.GRASSLAND;
      }
    }
  }
  
  return newGrid;
}

function addSemiDesertTransition(grid: CellState[][], count: number): CellState[][] {
  const size = grid.length;
  const newGrid = grid.map(row => [...row]);
  
  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    if (newGrid[x][y] === CellState.DESERT) {
      newGrid[x][y] = CellState.SEMI_DESERT;
    }
  }
  
  return newGrid;
}

function generateTaklamakanGrid(): CellState[][] {
  let grid = generateEmptyGrid(GRID_SIZE, CellState.DESERT);
  grid = addRandomWaterBodies(grid, 2, 2, 4);
  grid = addSemiDesertTransition(grid, 80);
  grid = addRandomVegetation(grid, 0.02, 0.1);
  return grid;
}

function generateMaowusuGrid(): CellState[][] {
  let grid = generateEmptyGrid(GRID_SIZE, CellState.SEMI_DESERT);
  
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      const rand = Math.random();
      if (rand < 0.3) {
        grid[x][y] = CellState.DESERT;
      } else if (rand < 0.5) {
        grid[x][y] = CellState.GRASSLAND;
      } else if (rand < 0.6) {
        grid[x][y] = CellState.FOREST;
      }
    }
  }
  
  grid = addRandomWaterBodies(grid, 4, 2, 5);
  return grid;
}

function generateKubuqiGrid(): CellState[][] {
  let grid = generateEmptyGrid(GRID_SIZE, CellState.DESERT);
  
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      const distFromCenter = Math.sqrt((x - GRID_SIZE/2) ** 2 + (y - GRID_SIZE/2) ** 2);
      if (distFromCenter < GRID_SIZE * 0.3) {
        const rand = Math.random();
        if (rand < 0.4) {
          grid[x][y] = CellState.SEMI_DESERT;
        } else if (rand < 0.6) {
          grid[x][y] = CellState.GRASSLAND;
        } else if (rand < 0.7) {
          grid[x][y] = CellState.FOREST;
        }
      }
    }
  }
  
  grid = addRandomWaterBodies(grid, 3, 2, 4);
  return grid;
}

export const PRESET_SCENARIOS: ScenarioConfig[] = [
  {
    id: 'taklamakan',
    name: '塔克拉玛干沙漠',
    description: '中国最大的沙漠，位于新疆塔里木盆地，气候极端干旱，年降水量不足50mm',
    gridSize: GRID_SIZE,
    initialGrid: generateTaklamakanGrid(),
    defaultParams: {
      precipitation: 30,
      temperature: 12,
      windSpeed: 8,
      humanActivity: 2,
    },
    defaultStrategy: {
      treePlanting: 0,
      sandControl: 0,
      waterSupplement: 0,
    },
  },
  {
    id: 'maowusu',
    name: '毛乌素沙地',
    description: '位于内蒙古鄂尔多斯，中国绿化治理成功典范，经过数十年治理已实现"绿进沙退"',
    gridSize: GRID_SIZE,
    initialGrid: generateMaowusuGrid(),
    defaultParams: {
      precipitation: 250,
      temperature: 8,
      windSpeed: 5,
      humanActivity: 5,
    },
    defaultStrategy: {
      treePlanting: 8,
      sandControl: 7,
      waterSupplement: 4,
    },
  },
  {
    id: 'kubuqi',
    name: '库布齐沙漠',
    description: '位于内蒙古鄂尔多斯高原，中国第七大沙漠，库布齐模式享誉全球',
    gridSize: GRID_SIZE,
    initialGrid: generateKubuqiGrid(),
    defaultParams: {
      precipitation: 150,
      temperature: 10,
      windSpeed: 6,
      humanActivity: 4,
    },
    defaultStrategy: {
      treePlanting: 5,
      sandControl: 6,
      waterSupplement: 3,
    },
  },
  {
    id: 'custom',
    name: '自定义场景',
    description: '从头开始构建您自己的沙漠治理沙盘',
    gridSize: GRID_SIZE,
    initialGrid: generateEmptyGrid(GRID_SIZE, CellState.DESERT),
    defaultParams: {
      precipitation: 100,
      temperature: 15,
      windSpeed: 5,
      humanActivity: 5,
    },
    defaultStrategy: {
      treePlanting: 0,
      sandControl: 0,
      waterSupplement: 0,
    },
  },
];
