import { SIMULATION_CONFIG, type SimulationMode, type OceanCell, type OceanCurrent, type Particle } from '@/types/elnino';

const { GRID_WIDTH, GRID_HEIGHT, BASE_TEMPERATURE, MAX_ANOMALY, MIN_ANOMALY } = SIMULATION_CONFIG;

function gaussian(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  return Math.exp(-(((x - cx) ** 2) / (2 * sx ** 2) + ((y - cy) ** 2) / (2 * sy ** 2)));
}

export function generateTemperatureData(mode: SimulationMode, time: number): OceanCell[][] {
  const cells: OceanCell[][] = [];
  const timePhase = Math.sin(time * 0.1);
  const annualCycle = Math.sin(time * 0.05);

  for (let y = 0; y < GRID_HEIGHT; y++) {
    cells[y] = [];
    for (let x = 0; x < GRID_WIDTH; x++) {
      const nx = x / GRID_WIDTH;
      const ny = y / GRID_HEIGHT;

      let baseTemp = BASE_TEMPERATURE;
      baseTemp -= Math.abs(ny - 0.5) * 15;

      const equatorFactor = Math.exp(-Math.pow((ny - 0.5) * 8, 2));
      baseTemp += equatorFactor * 5;

      const westWarmPool = gaussian(nx, ny, 0.15, 0.5, 0.2, 0.25) * 6;
      const eastColdTongue = gaussian(nx, ny, 0.85, 0.5, 0.25, 0.15) * 4;
      baseTemp += westWarmPool - eastColdTongue;

      let anomaly = 0;

      if (mode === 'elnino') {
        const elninoStrength = Math.min(1, time / 30);
        const warmAnomaly = gaussian(nx, ny, 0.5 + timePhase * 0.1, 0.5, 0.4, 0.15) * MAX_ANOMALY * elninoStrength;
        const eastWarm = gaussian(nx, ny, 0.8, 0.5, 0.2, 0.2) * 3 * elninoStrength;
        anomaly = warmAnomaly + eastWarm;

        const westCool = gaussian(nx, ny, 0.1, 0.5, 0.15, 0.2) * 2 * elninoStrength;
        anomaly -= westCool;
      } else if (mode === 'lanina') {
        const laninaStrength = Math.min(1, time / 30);
        const coldAnomaly = gaussian(nx, ny, 0.5 + timePhase * 0.1, 0.5, 0.4, 0.15) * MIN_ANOMALY * laninaStrength;
        const eastCold = gaussian(nx, ny, 0.8, 0.5, 0.25, 0.2) * 3 * laninaStrength;
        anomaly = coldAnomaly - eastCold;

        const westWarm = gaussian(nx, ny, 0.1, 0.5, 0.15, 0.2) * 2 * laninaStrength;
        anomaly += westWarm;
      }

      anomaly += Math.sin(nx * 10 + time * 0.2) * 0.3;
      anomaly += Math.cos(ny * 8 + time * 0.15) * 0.2;
      anomaly += annualCycle * 0.5 * equatorFactor;

      anomaly = Math.max(MIN_ANOMALY, Math.min(MAX_ANOMALY, anomaly));

      const temperature = Math.max(15, Math.min(32, baseTemp + anomaly));

      cells[y][x] = {
        x,
        y,
        temperature,
        anomaly,
      };
    }
  }

  return cells;
}

export function generateOceanCurrents(mode: SimulationMode, time: number): OceanCurrent[][] {
  const currents: OceanCurrent[][] = [];
  const timePhase = Math.sin(time * 0.08);

  for (let y = 0; y < GRID_HEIGHT; y++) {
    currents[y] = [];
    for (let x = 0; x < GRID_WIDTH; x++) {
      const nx = x / GRID_WIDTH;
      const ny = y / GRID_HEIGHT;

      const equatorFactor = Math.exp(-Math.pow((ny - 0.5) * 10, 2));

      let angle = Math.PI;
      let speed = 0.5;
      let strength = 0.3;

      if (ny < 0.3) {
        angle = Math.PI * 0.85;
        speed = 0.6;
      } else if (ny > 0.7) {
        angle = Math.PI * 1.15;
        speed = 0.6;
      } else if (Math.abs(ny - 0.5) < 0.1) {
        angle = Math.PI * 0.95;
        speed = 0.8;
        strength = 0.7;

        if (mode === 'elnino') {
          const elninoStrength = Math.min(1, time / 30);
          const counterCurrentStrength = equatorFactor * elninoStrength;
          angle = Math.PI * (0.95 + 0.4 * counterCurrentStrength);
          speed = 0.8 - 0.5 * counterCurrentStrength;
          strength = 0.7 - 0.3 * counterCurrentStrength;
        } else if (mode === 'lanina') {
          const laninaStrength = Math.min(1, time / 30);
          angle = Math.PI * (0.95 - 0.2 * laninaStrength);
          speed = 0.8 + 0.3 * laninaStrength;
          strength = 0.7 + 0.2 * laninaStrength;
        }
      }

      if (nx < 0.2) {
        angle += (0.5 - ny) * 0.5;
      } else if (nx > 0.8) {
        angle += (ny - 0.5) * 0.5;
      }

      angle += Math.sin(nx * 8 + time * 0.1) * 0.1;
      angle += Math.cos(ny * 6 + time * 0.12) * 0.08;

      speed += Math.sin(nx * 12 + time * 0.15) * 0.1;
      speed += timePhase * 0.1;

      currents[y][x] = {
        x,
        y,
        angle,
        speed: Math.max(0.1, speed),
        strength: Math.max(0.1, Math.min(1, strength)),
      };
    }
  }

  return currents;
}

export function createParticle(width: number, height: number, mode: SimulationMode): Particle {
  const x = Math.random() * width;
  const y = Math.random() * height;
  const isWarm = Math.random() > 0.5;

  let color: string;
  if (mode === 'elnino') {
    color = isWarm ? `hsla(${30 + Math.random() * 20}, 100%, 55%, 0.8)` : `hsla(${200 + Math.random() * 20}, 80%, 60%, 0.6)`;
  } else if (mode === 'lanina') {
    color = isWarm ? `hsla(${40 + Math.random() * 15}, 90%, 55%, 0.7)` : `hsla(${190 + Math.random() * 30}, 90%, 55%, 0.8)`;
  } else {
    color = isWarm ? `hsla(${35 + Math.random() * 15}, 95%, 55%, 0.75)` : `hsla(${195 + Math.random() * 25}, 85%, 60%, 0.7)`;
  }

  return {
    x,
    y,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    age: 0,
    maxAge: 200 + Math.random() * 200,
    size: 2 + Math.random() * 4,
    color,
  };
}

export function updateParticle(
  particle: Particle,
  width: number,
  height: number,
  currents: OceanCurrent[][],
  mode: SimulationMode,
  deltaTime: number,
): Particle {
  const nx = particle.x / width;
  const ny = particle.y / height;

  const gx = Math.max(0, Math.min(GRID_WIDTH - 1, Math.floor(nx * GRID_WIDTH)));
  const gy = Math.max(0, Math.min(GRID_HEIGHT - 1, Math.floor(ny * GRID_HEIGHT)));

  const current = currents[gy]?.[gx];

  if (current) {
    const currentInfluence = current.strength * 0.5;
    particle.vx += Math.cos(current.angle) * current.speed * currentInfluence * deltaTime;
    particle.vy += Math.sin(current.angle) * current.speed * currentInfluence * deltaTime;

    const equatorFactor = Math.exp(-Math.pow((ny - 0.5) * 8, 2));
    if (mode === 'elnino') {
      particle.vx += equatorFactor * 0.03 * deltaTime;
    } else if (mode === 'lanina') {
      particle.vx -= equatorFactor * 0.03 * deltaTime;
    }
  }

  particle.vx += (Math.random() - 0.5) * 0.02;
  particle.vy += (Math.random() - 0.5) * 0.02;

  particle.vx *= 0.98;
  particle.vy *= 0.98;

  particle.x += particle.vx * deltaTime * 0.5;
  particle.y += particle.vy * deltaTime * 0.5;

  if (particle.x < 0) particle.x = width;
  if (particle.x > width) particle.x = 0;
  if (particle.y < 0) particle.y = height;
  if (particle.y > height) particle.y = 0;

  particle.age += deltaTime;

  return particle;
}

export function temperatureToColor(temp: number, anomaly: number): string {
  const normalizedAnomaly = (anomaly - MIN_ANOMALY) / (MAX_ANOMALY - MIN_ANOMALY);

  let h: number, s: number, l: number;

  if (anomaly < -1) {
    h = 210 + (anomaly + 5) * 10;
    s = 80 + Math.abs(anomaly) * 4;
    l = 40 + (anomaly + 5) * 5;
  } else if (anomaly > 1) {
    h = 40 - (anomaly - 1) * 10;
    s = 90 + anomaly * 2;
    l = 45 + anomaly * 5;
  } else {
    h = 160 + (1 - anomaly) * 25;
    s = 70;
    l = 45 + anomaly * 5;
  }

  h = Math.max(0, Math.min(360, h));
  s = Math.max(50, Math.min(100, s));
  l = Math.max(30, Math.min(70, l));

  return `hsl(${h}, ${s}%, ${l}%)`;
}

export function anomalyToColor(anomaly: number): string {
  const normalized = Math.max(-1, Math.min(1, anomaly / MAX_ANOMALY));

  if (normalized > 0) {
    const intensity = Math.pow(normalized, 0.7);
    const r = Math.floor(255);
    const g = Math.floor(180 * (1 - intensity));
    const b = Math.floor(100 * (1 - intensity));
    return `rgb(${r}, ${g}, ${b})`;
  } else {
    const intensity = Math.pow(-normalized, 0.7);
    const r = Math.floor(100 * (1 - intensity));
    const g = Math.floor(180 * (1 - intensity));
    const b = Math.floor(255);
    return `rgb(${r}, ${g}, ${b})`;
  }
}
