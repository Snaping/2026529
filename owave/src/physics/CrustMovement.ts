import type { EarthquakeParams } from './types';

export class CrustMovementSimulator {
  private gridSize: number;
  private displacement: Float32Array;
  private currentEarthquake: EarthquakeParams | null = null;
  private elapsedTime: number = 0;
  private isActive: boolean = false;

  constructor(gridSize: number) {
    this.gridSize = gridSize;
    this.displacement = new Float32Array(gridSize * gridSize);
  }

  public startEarthquake(params: EarthquakeParams): void {
    this.currentEarthquake = params;
    this.elapsedTime = 0;
    this.isActive = true;
    this.displacement.fill(0);
  }

  public update(dt: number): Float32Array {
    if (!this.isActive || !this.currentEarthquake) {
      return this.displacement;
    }

    this.elapsedTime += dt;

    if (this.elapsedTime >= this.currentEarthquake.duration) {
      this.isActive = false;
      return this.displacement;
    }

    this.calculateDisplacement();
    return this.displacement;
  }

  private calculateDisplacement(): void {
    if (!this.currentEarthquake) return;

    const { magnitude, epicenterX, epicenterY, radius, duration } = this.currentEarthquake;
    const progress = this.elapsedTime / duration;

    const envelope = Math.sin(Math.PI * progress);
    const maxDisplacement = (magnitude - 5) * 2.5;

    for (let y = 0; y < this.gridSize; y++) {
      for (let x = 0; x < this.gridSize; x++) {
        const dx = x - epicenterX;
        const dy = y - epicenterY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < radius) {
          const falloff = 1 - distance / radius;
          const gaussian = Math.exp(-(distance * distance) / (radius * radius * 0.3));
          const displacement = maxDisplacement * envelope * gaussian * falloff;
          
          const idx = y * this.gridSize + x;
          this.displacement[idx] = displacement;
        }
      }
    }
  }

  public getDisplacement(): Float32Array {
    return this.displacement;
  }

  public getProgress(): number {
    if (!this.currentEarthquake) return 0;
    return Math.min(1, this.elapsedTime / this.currentEarthquake.duration);
  }

  public isEarthquakeActive(): boolean {
    return this.isActive;
  }

  public reset(): void {
    this.displacement.fill(0);
    this.currentEarthquake = null;
    this.elapsedTime = 0;
    this.isActive = false;
  }

  public getMaxDisplacement(): number {
    let max = 0;
    for (let i = 0; i < this.displacement.length; i++) {
      max = Math.max(max, Math.abs(this.displacement[i]));
    }
    return max;
  }
}

export function createDefaultEarthquake(gridSize: number): EarthquakeParams {
  return {
    magnitude: 8.5,
    epicenterX: Math.floor(gridSize / 2),
    epicenterY: Math.floor(gridSize / 2),
    radius: Math.floor(gridSize / 4),
    duration: 3.0,
    startTime: 0,
  };
}
