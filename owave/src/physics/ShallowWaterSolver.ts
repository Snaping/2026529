import type { WaterState, SimulationParams } from './types';

export class ShallowWaterSolver {
  private gridSize: number;
  private cellSize: number;
  private gravity: number;
  private damping: number;
  private waterDepth: number;
  private timeScale: number;

  private prev: Float32Array;
  private curr: Float32Array;
  private next: Float32Array;
  private velocityX: Float32Array;
  private velocityY: Float32Array;
  private bathymetry: Float32Array;
  private energy: Float32Array;

  constructor(params: SimulationParams) {
    this.gridSize = params.gridSize;
    this.cellSize = params.cellSize;
    this.gravity = params.gravity;
    this.damping = params.damping;
    this.waterDepth = params.waterDepth;
    this.timeScale = params.timeScale;

    const size = this.gridSize * this.gridSize;

    this.prev = new Float32Array(size);
    this.curr = new Float32Array(size);
    this.next = new Float32Array(size);
    this.velocityX = new Float32Array(size);
    this.velocityY = new Float32Array(size);
    this.bathymetry = new Float32Array(size);
    this.energy = new Float32Array(size);

    this.initializeState();
  }

  private initializeState(): void {
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      this.prev[i] = this.waterDepth;
      this.curr[i] = this.waterDepth;
      this.next[i] = this.waterDepth;
      this.velocityX[i] = 0;
      this.velocityY[i] = 0;
      this.bathymetry[i] = 0;
      this.energy[i] = 0;
    }
  }

  private getIndex(x: number, y: number): number {
    return y * this.gridSize + x;
  }

  public setBathymetry(bathymetry: Float32Array): void {
    this.bathymetry.set(bathymetry);
  }

  public applyEarthquakeDisplacement(displacement: Float32Array): void {
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      this.prev[i] += displacement[i];
      this.curr[i] += displacement[i];
    }
  }

  public step(dt: number): void {
    const adjustedDt = dt * this.timeScale;
    const dx = this.cellSize;
    const c = Math.sqrt(this.gravity * this.waterDepth);

    const maxDt = 0.4 * dx / c;
    const numSubSteps = Math.max(1, Math.ceil(adjustedDt / maxDt));
    const subDt = adjustedDt / numSubSteps;

    for (let step = 0; step < numSubSteps; step++) {
      this.singleStep(subDt, dx, c);
    }

    this.calculateEnergy();
  }

  private singleStep(dt: number, dx: number, c: number): void {
    const c2dt2 = c * c * dt * dt;
    const dx2 = dx * dx;
    const dampingFactor = 1 - this.damping * dt;

    for (let y = 1; y < this.gridSize - 1; y++) {
      for (let x = 1; x < this.gridSize - 1; x++) {
        const idx = this.getIndex(x, y);
        const idxL = this.getIndex(x - 1, y);
        const idxR = this.getIndex(x + 1, y);
        const idxU = this.getIndex(x, y - 1);
        const idxD = this.getIndex(x, y + 1);

        const h = this.curr[idx];
        const hL = this.curr[idxL];
        const hR = this.curr[idxR];
        const hU = this.curr[idxU];
        const hD = this.curr[idxD];

        const laplacian = (hR + hL + hU + hD - 4 * h) / dx2;
        const newHeight = 2 * h - this.prev[idx] + c2dt2 * laplacian;

        this.next[idx] = this.waterDepth + (newHeight - this.waterDepth) * dampingFactor;
      }
    }

    this.applyBoundaryConditions();

    const temp = this.prev;
    this.prev = this.curr;
    this.curr = this.next;
    this.next = temp;
  }

  private applyBoundaryConditions(): void {
    for (let x = 0; x < this.gridSize; x++) {
      this.next[this.getIndex(x, 0)] = this.next[this.getIndex(x, 2)];
      this.next[this.getIndex(x, this.gridSize - 1)] = this.next[this.getIndex(x, this.gridSize - 3)];
      this.next[this.getIndex(0, x)] = this.next[this.getIndex(2, x)];
      this.next[this.getIndex(this.gridSize - 1, x)] = this.next[this.getIndex(this.gridSize - 3, x)];
    }
  }

  private calculateEnergy(): void {
    const size = this.gridSize * this.gridSize;
    const rho = 1025;
    const baseH = this.waterDepth;

    for (let i = 0; i < size; i++) {
      const h = this.curr[i];
      const dh = h - baseH;
      this.energy[i] = 0.5 * rho * this.gravity * dh * dh;
    }
  }

  public getState(): WaterState {
    return {
      height: this.curr.slice(),
      velocityX: this.velocityX.slice(),
      velocityY: this.velocityY.slice(),
      bathymetry: this.bathymetry.slice(),
      energy: this.energy.slice(),
    };
  }

  public getHeightField(): Float32Array {
    return this.curr;
  }

  public getEnergyField(): Float32Array {
    return this.energy;
  }

  public getMaxWaveHeight(): number {
    let maxHeight = 0;
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      const deviation = Math.abs(this.curr[i] - this.waterDepth);
      if (deviation > maxHeight) {
        maxHeight = deviation;
      }
    }
    return maxHeight;
  }

  public getTotalEnergy(): number {
    let total = 0;
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      total += this.energy[i];
    }
    return total;
  }

  public reset(): void {
    this.initializeState();
  }

  public updateParams(params: Partial<SimulationParams>): void {
    if (params.gravity !== undefined) this.gravity = params.gravity;
    if (params.damping !== undefined) this.damping = params.damping;
    if (params.waterDepth !== undefined) this.waterDepth = params.waterDepth;
    if (params.timeScale !== undefined) this.timeScale = params.timeScale;
  }

  public getGridSize(): number {
    return this.gridSize;
  }

  public getBaseDepth(): number {
    return this.waterDepth;
  }
}
