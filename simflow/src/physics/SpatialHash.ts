import type { Vector3 } from '@/types/fluid';
import { vec3 } from '@/utils/math';

export class SpatialHash {
  private cellSize: number;
  private table: Map<number, number[]>;
  private maxParticles: number;

  constructor(cellSize: number, maxParticles: number) {
    this.cellSize = cellSize;
    this.maxParticles = maxParticles;
    this.table = new Map();
  }

  private getCellIndex(position: Vector3): [number, number, number] {
    return [
      Math.floor(position.x / this.cellSize),
      Math.floor(position.y / this.cellSize),
      Math.floor(position.z / this.cellSize),
    ];
  }

  private hashKey(cx: number, cy: number, cz: number): number {
    const p1 = 73856093;
    const p2 = 19349663;
    const p3 = 83492791;
    return (
      ((cx * p1) ^ (cy * p2) ^ (cz * p3)) >>> 0
    ) % (this.maxParticles * 2);
  }

  build(positions: Float32Array): void {
    this.table.clear();
    const particleCount = positions.length / 3;

    for (let i = 0; i < particleCount; i++) {
      const pos = {
        x: positions[i * 3],
        y: positions[i * 3 + 1],
        z: positions[i * 3 + 2],
      };
      const [cx, cy, cz] = this.getCellIndex(pos);
      const key = this.hashKey(cx, cy, cz);

      if (!this.table.has(key)) {
        this.table.set(key, []);
      }
      this.table.get(key)!.push(i);
    }
  }

  getNeighbors(position: Vector3, radius: number): number[] {
    const neighbors: number[] = [];
    const [cx, cy, cz] = this.getCellIndex(position);
    const cellRadius = Math.ceil(radius / this.cellSize);

    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dy = -cellRadius; dy <= cellRadius; dy++) {
        for (let dz = -cellRadius; dz <= cellRadius; dz++) {
          const key = this.hashKey(cx + dx, cy + dy, cz + dz);
          const cellParticles = this.table.get(key);
          if (cellParticles) {
            neighbors.push(...cellParticles);
          }
        }
      }
    }

    return neighbors;
  }

  clear(): void {
    this.table.clear();
  }
}
