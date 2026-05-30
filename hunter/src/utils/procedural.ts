export class PerlinNoise {
  private permutation: number[];

  constructor(seed: number = Math.random() * 10000) {
    this.permutation = this.generatePermutation(seed);
  }

  private generatePermutation(seed: number): number[] {
    const p: number[] = [];
    for (let i = 0; i < 256; i++) {
      p[i] = i;
    }
    
    let n = seed;
    for (let i = 255; i > 0; i--) {
      n = (n * 16807) % 2147483647;
      const j = n % (i + 1);
      [p[i], p[j]] = [p[j], p[i]];
    }
    
    return [...p, ...p];
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(a: number, b: number, t: number): number {
    return a + t * (b - a);
  }

  private grad(hash: number, x: number, y: number, z: number): number {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  noise(x: number, y: number = 0, z: number = 0): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);

    const u = this.fade(x);
    const v = this.fade(y);
    const w = this.fade(z);

    const A = this.permutation[X] + Y;
    const AA = this.permutation[A] + Z;
    const AB = this.permutation[A + 1] + Z;
    const B = this.permutation[X + 1] + Y;
    const BA = this.permutation[B] + Z;
    const BB = this.permutation[B + 1] + Z;

    return this.lerp(
      this.lerp(
        this.lerp(this.grad(this.permutation[AA], x, y, z), this.grad(this.permutation[BA], x - 1, y, z), u),
        this.lerp(this.grad(this.permutation[AB], x, y - 1, z), this.grad(this.permutation[BB], x - 1, y - 1, z), u),
        v
      ),
      this.lerp(
        this.lerp(this.grad(this.permutation[AA + 1], x, y, z - 1), this.grad(this.permutation[BA + 1], x - 1, y, z - 1), u),
        this.lerp(this.grad(this.permutation[AB + 1], x, y - 1, z - 1), this.grad(this.permutation[BB + 1], x - 1, y - 1, z - 1), u),
        v
      ),
      w
    );
  }

  octaveNoise(x: number, y: number, octaves: number, persistence: number): number {
    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return total / maxValue;
  }
}

export const terrainNoise = new PerlinNoise(42);

export function getTerrainHeight(x: number, z: number): number {
  const baseHeight = terrainNoise.octaveNoise(x * 0.02, z * 0.02, 4, 0.5) * 3;
  const detailHeight = terrainNoise.octaveNoise(x * 0.08, z * 0.08, 2, 0.5) * 0.5;
  return baseHeight + detailHeight;
}

export function getTerrainColor(x: number, z: number, height: number): [number, number, number] {
  const moisture = Math.abs(terrainNoise.noise(x * 0.015, z * 0.015));
  
  if (height < -0.5) {
    return [0.2, 0.15, 0.1];
  } else if (height < 0.5) {
    const grass = 0.5 + moisture * 0.3;
    return [0.35 + grass * 0.1, 0.45 + grass * 0.15, 0.2];
  } else if (height < 2) {
    return [0.5, 0.45, 0.35];
  } else {
    return [0.8, 0.78, 0.75];
  }
}

export function randomRange(min: number, max: number, seed: number = Math.random()): number {
  const x = Math.sin(seed * 12.9898 + seed * 78.233) * 43758.5453;
  const r = x - Math.floor(x);
  return min + r * (max - min);
}

export function generatePoissonDiskSampling(
  width: number,
  height: number,
  minDist: number,
  maxPoints: number,
  seed: number = 42
): [number, number][] {
  const points: [number, number][] = [];
  const cellSize = minDist / Math.sqrt(2);
  const gridCols = Math.ceil(width / cellSize);
  const gridRows = Math.ceil(height / cellSize);
  const grid: ([number, number] | null)[][] = Array(gridCols).fill(null).map(() => Array(gridRows).fill(null));
  
  let rngSeed = seed;
  const rng = () => {
    rngSeed = (rngSeed * 9301 + 49297) % 233280;
    return rngSeed / 233280;
  };

  function isValidPoint(px: number, py: number): boolean {
    const col = Math.floor(px / cellSize);
    const row = Math.floor(py / cellSize);
    
    for (let i = Math.max(0, col - 2); i <= Math.min(gridCols - 1, col + 2); i++) {
      for (let j = Math.max(0, row - 2); j <= Math.min(gridRows - 1, row + 2); j++) {
        const cell = grid[i][j];
        if (cell) {
          const dx = px - cell[0];
          const dy = py - cell[1];
          if (dx * dx + dy * dy < minDist * minDist) {
            return false;
          }
        }
      }
    }
    return true;
  }

  const activeList: [number, number][] = [];
  const firstPoint: [number, number] = [rng() * width, rng() * height];
  points.push(firstPoint);
  activeList.push(firstPoint);
  grid[Math.floor(firstPoint[0] / cellSize)][Math.floor(firstPoint[1] / cellSize)] = firstPoint;

  while (activeList.length > 0 && points.length < maxPoints) {
    const randomIndex = Math.floor(rng() * activeList.length);
    const [ax, ay] = activeList[randomIndex];
    let found = false;

    for (let k = 0; k < 30; k++) {
      const angle = rng() * Math.PI * 2;
      const dist = minDist * (1 + rng());
      const px = ax + Math.cos(angle) * dist;
      const py = ay + Math.sin(angle) * dist;

      if (px >= 0 && px < width && py >= 0 && py < height && isValidPoint(px, py)) {
        const newPoint: [number, number] = [px, py];
        points.push(newPoint);
        activeList.push(newPoint);
        grid[Math.floor(px / cellSize)][Math.floor(py / cellSize)] = newPoint;
        found = true;
        break;
      }
    }

    if (!found) {
      activeList.splice(randomIndex, 1);
    }
  }

  return points;
}

export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

export function easeInQuad(t: number): number {
  return t * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, smoothing: number, dt: number): number {
  const t = 1 - Math.exp(-smoothing * dt);
  return lerp(current, target, t);
}
