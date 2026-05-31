import {
  Cell,
  CellState,
  EnvParams,
  GreenStrategy,
  SimulationStats,
  ScenarioConfig,
} from './types';
import {
  GRID_SIZE,
  NEIGHBOR_DIRECTIONS,
  STATE_THRESHOLDS,
} from './constants';

export class SimulationEngine {
  private grid: Cell[][] = [];
  private params: EnvParams;
  private strategy: GreenStrategy;
  private generation: number = 0;
  private initialScenario: ScenarioConfig | null = null;

  constructor() {
    this.params = {
      precipitation: 100,
      temperature: 15,
      windSpeed: 5,
      humanActivity: 5,
    };
    this.strategy = {
      treePlanting: 0,
      sandControl: 0,
      waterSupplement: 0,
    };
  }

  init(scenario: ScenarioConfig): void {
    this.initialScenario = scenario;
    this.generation = 0;
    this.params = { ...scenario.defaultParams };
    this.strategy = { ...scenario.defaultStrategy };

    this.grid = [];
    for (let x = 0; x < scenario.gridSize; x++) {
      const row: Cell[] = [];
      for (let y = 0; y < scenario.gridSize; y++) {
        const state = scenario.initialGrid[x][y];
        row.push(this.createCell(state, x, y));
      }
      this.grid.push(row);
    }
  }

  private createCell(state: CellState, x: number, y: number): Cell {
    const elevation = this.generateElevation(x, y);
    
    switch (state) {
      case CellState.FOREST:
        return { state, vegetation: 85, erosion: 10, moisture: 60, elevation };
      case CellState.GRASSLAND:
        return { state, vegetation: 55, erosion: 25, moisture: 45, elevation };
      case CellState.SEMI_DESERT:
        return { state, vegetation: 30, erosion: 50, moisture: 25, elevation };
      case CellState.DESERT:
        return { state, vegetation: 10, erosion: 75, moisture: 10, elevation };
      case CellState.WATER:
        return { state, vegetation: 0, erosion: 0, moisture: 100, elevation: elevation * 0.5 };
      case CellState.CITY:
        return { state, vegetation: 5, erosion: 90, moisture: 20, elevation };
      default:
        return { state: CellState.DESERT, vegetation: 10, erosion: 75, moisture: 10, elevation };
    }
  }

  private generateElevation(x: number, y: number): number {
    const noise = Math.sin(x * 0.1) * Math.cos(y * 0.1) + 
                  Math.sin(x * 0.05 + y * 0.05) * 0.5;
    return Math.floor(((noise + 1.5) / 3) * 100);
  }

  getGrid(): Cell[][] {
    return this.grid;
  }

  getSize(): number {
    return this.grid.length;
  }

  getGeneration(): number {
    return this.generation;
  }

  getParams(): EnvParams {
    return { ...this.params };
  }

  setParams(params: EnvParams): void {
    this.params = { ...params };
  }

  getStrategy(): GreenStrategy {
    return { ...this.strategy };
  }

  setStrategy(strategy: GreenStrategy): void {
    this.strategy = { ...strategy };
  }

  setCellState(x: number, y: number, state: CellState): void {
    if (x >= 0 && x < this.grid.length && y >= 0 && y < this.grid[0].length) {
      this.grid[x][y] = this.createCell(state, x, y);
    }
  }

  step(): void {
    const size = this.grid.length;
    const newGrid: Cell[][] = [];

    for (let x = 0; x < size; x++) {
      const newRow: Cell[] = [];
      for (let y = 0; y < size; y++) {
        newRow.push(this.computeNextState(x, y));
      }
      newGrid.push(newRow);
    }

    this.grid = newGrid;
    this.generation++;
  }

  private computeNextState(x: number, y: number): Cell {
    const cell = this.grid[x][y];
    
    if (cell.state === CellState.WATER || cell.state === CellState.CITY) {
      return { ...cell };
    }

    const neighbors = this.getNeighbors(x, y);
    const newCell = { ...cell };

    const avgNeighborVegetation = neighbors.reduce((sum, n) => sum + n.vegetation, 0) / neighbors.length;
    const avgNeighborMoisture = neighbors.reduce((sum, n) => sum + n.moisture, 0) / neighbors.length;
    const avgNeighborErosion = neighbors.reduce((sum, n) => sum + n.erosion, 0) / neighbors.length;

    const precipEffect = this.params.precipitation / 800;
    const tempEffect = 1 - Math.abs(this.params.temperature - 15) / 40;
    const windEffect = this.params.windSpeed / 10;
    const humanEffect = this.params.humanActivity / 10;

    const plantingEffect = this.strategy.treePlanting / 10;
    const sandControlEffect = this.strategy.sandControl / 10;
    const waterEffect = this.strategy.waterSupplement / 10;

    let vegetationDelta = 0;
    let erosionDelta = 0;
    let moistureDelta = 0;

    moistureDelta += precipEffect * 15;
    moistureDelta += waterEffect * 12;
    moistureDelta += avgNeighborMoisture * 0.05;
    moistureDelta -= tempEffect * windEffect * 8;
    moistureDelta -= (1 - sandControlEffect) * windEffect * 5;

    vegetationDelta += precipEffect * 8;
    vegetationDelta += tempEffect * 5;
    vegetationDelta += waterEffect * 6;
    vegetationDelta += plantingEffect * 10;
    vegetationDelta += avgNeighborVegetation * 0.1;
    vegetationDelta -= windEffect * (1 - sandControlEffect) * 6;
    vegetationDelta -= erosionDelta * 0.3;

    if (humanEffect > 0.5) {
      vegetationDelta -= (humanEffect - 0.5) * 8;
      erosionDelta += (humanEffect - 0.5) * 10;
    } else {
      vegetationDelta += (0.5 - humanEffect) * 4;
    }

    erosionDelta += windEffect * (1 - sandControlEffect) * 8;
    erosionDelta += avgNeighborErosion * 0.08;
    erosionDelta -= vegetationDelta * 0.5;
    erosionDelta -= sandControlEffect * 8;
    erosionDelta -= plantingEffect * 5;

    const randomFactor = (Math.random() - 0.5) * 4;
    vegetationDelta += randomFactor;
    erosionDelta += randomFactor * 0.5;

    newCell.moisture = Math.max(0, Math.min(100, newCell.moisture + moistureDelta));
    newCell.vegetation = Math.max(0, Math.min(100, newCell.vegetation + vegetationDelta));
    newCell.erosion = Math.max(0, Math.min(100, newCell.erosion + erosionDelta));

    const moistureFactor = newCell.moisture / 100;
    newCell.vegetation *= (0.5 + moistureFactor * 0.5);
    newCell.erosion *= (1.2 - moistureFactor * 0.4);

    newCell.vegetation = Math.max(0, Math.min(100, newCell.vegetation));
    newCell.erosion = Math.max(0, Math.min(100, newCell.erosion));

    if (newCell.vegetation >= STATE_THRESHOLDS.FOREST) {
      newCell.state = CellState.FOREST;
    } else if (newCell.vegetation >= STATE_THRESHOLDS.GRASSLAND) {
      newCell.state = CellState.GRASSLAND;
    } else if (newCell.vegetation >= STATE_THRESHOLDS.SEMI_DESERT) {
      newCell.state = CellState.SEMI_DESERT;
    } else {
      newCell.state = CellState.DESERT;
    }

    return newCell;
  }

  private getNeighbors(x: number, y: number): Cell[] {
    const neighbors: Cell[] = [];
    const size = this.grid.length;

    for (const [dx, dy] of NEIGHBOR_DIRECTIONS) {
      const nx = x + dx;
      const ny = y + dy;
      
      if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
        neighbors.push(this.grid[nx][ny]);
      }
    }

    return neighbors;
  }

  getStats(): SimulationStats {
    const size = this.grid.length;
    let totalVegetation = 0;
    let totalErosion = 0;
    let desertCount = 0;
    let greenCount = 0;
    let waterCount = 0;
    let forestCount = 0;

    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        const cell = this.grid[x][y];
        totalVegetation += cell.vegetation;
        totalErosion += cell.erosion;
        
        if (cell.state === CellState.DESERT) {
          desertCount++;
        } else if (cell.state === CellState.WATER) {
          waterCount++;
        } else if (cell.state === CellState.GRASSLAND || cell.state === CellState.FOREST) {
          greenCount++;
          if (cell.state === CellState.FOREST) {
            forestCount++;
          }
        }
      }
    }

    const totalCells = size * size;

    return {
      generation: this.generation,
      vegetationRate: (totalVegetation / totalCells),
      erosionRate: (totalErosion / totalCells),
      desertArea: (desertCount / totalCells) * 100,
      greenArea: (greenCount / totalCells) * 100,
      waterArea: (waterCount / totalCells) * 100,
      population: Math.floor(greenCount * 0.8 + forestCount * 2),
      carbonSequestration: Math.floor(forestCount * 50 + greenCount * 10),
    };
  }

  reset(): void {
    if (this.initialScenario) {
      this.init(this.initialScenario);
    }
  }

  clear(): void {
    const size = this.grid.length || GRID_SIZE;
    this.generation = 0;
    this.grid = [];
    
    for (let x = 0; x < size; x++) {
      const row: Cell[] = [];
      for (let y = 0; y < size; y++) {
        row.push(this.createCell(CellState.DESERT, x, y));
      }
      this.grid.push(row);
    }
  }
}
