import type { WaterState, SimulationParams } from './types';

export class ShallowWaterSolver {
  private gridSize: number;
  private cellSize: number;
  private gravity: number;
  private damping: number;
  private waterDepth: number;
  private timeScale: number;

  private height: Float32Array;
  private heightPrev: Float32Array;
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

    this.height = new Float32Array(size);
    this.heightPrev = new Float32Array(size);
    this.velocityX = new Float32Array(size);
    this.velocityY = new Float32Array(size);
    this.bathymetry = new Float32Array(size);
    this.energy = new Float32Array(size);

    this.initializeState();
  }

  private initializeState(): void {
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      this.height[i] = this.waterDepth;
      this.heightPrev[i] = this.waterDepth;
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
      this.height[i] += displacement[i];
      this.heightPrev[i] += displacement[i];
    }
  }

  public step(dt: number): void {
    const adjustedDt = dt * this.timeScale;
    const dx = this.cellSize;
    const c = Math.sqrt(this.gravity * this.waterDepth);

    const maxDt = 0.3 * dx / c;
    const numSubSteps = Math.max(1, Math.ceil(adjustedDt / maxDt));
    const subDt = adjustedDt / numSubSteps;

    for (let step = 0; step < numSubSteps; step++) {
      this.singleStep(subDt, dx, c);
    }

    this.calculateEnergy();
  }

  private singleStep(dt: number, dx: number, c: number): void {
    const c2 = c * c;
    const dt2 = dt * dt;
    const dx2 = dx * dx;
    const dampingFactor = 1 - this.damping * dt;

    const temp = new Float32Array(this.gridSize * this.gridSize);

    for (let y = 1; y < this.gridSize - 1; y++) {
      for (let x = 1; x < this.gridSize - 1; x++) {
        const idx = this.getIndex(x, y);
        const idxL = this.getIndex(x - 1, y);
        const idxR = this.getIndex(x + 1, y);
        const idxU = this.getIndex(x, y - 1);
        const idxD = this.getIndex(x, y + 1);

        const h = this.height[idx];
        const hPrev = this.heightPrev[idx];
        const hL = this.height[idxL];
        const hR = this.height[idxR];
        const hU = this.height[idxU];
        const hD = this.height[idxD];

        const laplacian = (hR + hL + hU + hD - 4 * h) / dx2;

        const newHeight = 2 * h - hPrev + c2 * dt2 * laplacian;

        temp[idx] = this.waterDepth + (newHeight - this.waterDepth) * dampingFactor;

        this.velocityX[idx] = (hR - hL) / (2 * dx) * c * dt;
        this.velocityY[idx] = (hD - hU) / (2 * dx) * c * dt;
      }
    }

    for (let y = 1; y < this.gridSize - 1; y++) {
      for (let x = 1; x < this.gridSize - 1; x++) {
        const idx = this.getIndex(x, y);
        this.heightPrev[idx] = this.height[idx];
        this.height[idx] = temp[idx];
      }
    }

    this.applyBoundaryConditions();
  }

  private applyBoundaryConditions(): void {
    for (let x = 0; x < this.gridSize; x++) {
      const idxTop = this.getIndex(x, 0);
      const idxBottom = this.getIndex(x, this.gridSize - 1);
      const idxLeft = this.getIndex(0, x);
      const idxRight = this.getIndex(this.gridSize - 1, x);

      this.height[idxTop] = this.height[this.getIndex(x, 2)];
      this.height[idxBottom] = this.height[this.getIndex(x, this.gridSize - 3)];
      this.height[idxLeft] = this.height[this.getIndex(2, x)];
      this.height[idxRight] = this.height[this.getIndex(this.gridSize - 3, x)];

      this.heightPrev[idxTop] = this.heightPrev[this.getIndex(x, 2)];
      this.heightPrev[idxBottom] = this.heightPrev[this.getIndex(x, this.gridSize - 3)];
      this.heightPrev[idxLeft] = this.heightPrev[this.getIndex(2, x)];
      this.heightPrev[idxRight] = this.heightPrev[this.getIndex(this.gridSize - 3, x)];
    }
  }

  private calculateEnergy(): void {
    const size = this.gridSize * this.gridSize;
    const rho = 1025;

    for (let i = 0; i < size; i++) {
      const h = this.height[i];
      const u = this.velocityX[i];
      const v = this.velocityY[i];
      const dh = h - this.waterDepth;
      const potentialEnergy = 0.5 * rho * this.gravity * dh * dh;
      const kineticEnergy = 0.5 * rho * this.waterDepth * (u * u + v * v);
      this.energy[i] = potentialEnergy + kineticEnergy;
    }
  }

  public getState(): WaterState {
    return {
      height: this.height.slice(),
      velocityX: this.velocityX.slice(),
      velocityY: this.velocityY.slice(),
      bathymetry: this.bathymetry.slice(),
      energy: this.energy.slice(),
    };
  }

  public getHeightField(): Float32Array {
    return this.height;
  }

  public getEnergyField(): Float32Array {
    return this.energy;
  }

  public getMaxWaveHeight(): number {
    let maxHeight = 0;
    const size = this.gridSize * this.gridSize;
    for (let i = 0; i < size; i++) {
      const deviation = Math.abs(this.height[i] - this.waterDepth);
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
