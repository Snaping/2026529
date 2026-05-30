export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  mass: number;
}

export interface SimulationParams {
  N: number;
  G: number;
  softening: number;
  dt: number;
  initialRadius: number;
}

export type SceneType = 'uniform' | 'double-halo' | 'cosmic-web';

export interface SimulationStatistics {
  time: number;
  kineticEnergy: number;
  potentialEnergy: number;
  totalEnergy: number;
  avgDensity: number;
  maxLocalDensity: number;
  centerOfMassX: number;
  centerOfMassY: number;
}

export function computeForces(
  particles: Particle[],
  G: number,
  softening: number
): void {
  const N = particles.length;
  const eps2 = softening * softening;

  for (let i = 0; i < N; i++) {
    particles[i].ax = 0;
    particles[i].ay = 0;
  }

  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = particles[j].x - particles[i].x;
      const dy = particles[j].y - particles[i].y;
      const dist2 = dx * dx + dy * dy + eps2;
      const invDist3 = Math.pow(dist2, -1.5);
      const fx = G * dx * invDist3;
      const fy = G * dy * invDist3;

      particles[i].ax += fx * particles[j].mass;
      particles[i].ay += fy * particles[j].mass;
      particles[j].ax -= fx * particles[i].mass;
      particles[j].ay -= fy * particles[i].mass;
    }
  }
}

export function leapfrogKickDriftKick(
  particles: Particle[],
  dt: number
): void {
  const halfDt = 0.5 * dt;
  const N = particles.length;

  for (let i = 0; i < N; i++) {
    particles[i].vx += particles[i].ax * halfDt;
    particles[i].vy += particles[i].ay * halfDt;
  }

  for (let i = 0; i < N; i++) {
    particles[i].x += particles[i].vx * dt;
    particles[i].y += particles[i].vy * dt;
  }
}

export function leapfrogSecondKick(
  particles: Particle[],
  dt: number
): void {
  const halfDt = 0.5 * dt;
  const N = particles.length;

  for (let i = 0; i < N; i++) {
    particles[i].vx += particles[i].ax * halfDt;
    particles[i].vy += particles[i].ay * halfDt;
  }
}

export function computeEnergy(
  particles: Particle[],
  G: number,
  softening: number
): { kinetic: number; potential: number; total: number } {
  const N = particles.length;
  const eps2 = softening * softening;
  let kinetic = 0;
  let potential = 0;

  for (let i = 0; i < N; i++) {
    const v2 = particles[i].vx * particles[i].vx + particles[i].vy * particles[i].vy;
    kinetic += 0.5 * particles[i].mass * v2;
  }

  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = particles[j].x - particles[i].x;
      const dy = particles[j].y - particles[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy + eps2);
      potential -= G * particles[i].mass * particles[j].mass / dist;
    }
  }

  return { kinetic, potential, total: kinetic + potential };
}

export function computeLocalDensity(
  particles: Particle[],
  index: number,
  radius: number
): number {
  let count = 0;
  const pi = particles[index];
  const r2 = radius * radius;

  for (let i = 0; i < particles.length; i++) {
    if (i === index) continue;
    const dx = particles[i].x - pi.x;
    const dy = particles[i].y - pi.y;
    if (dx * dx + dy * dy < r2) {
      count++;
    }
  }

  return count / (Math.PI * r2);
}

export function computeStatistics(
  particles: Particle[],
  G: number,
  softening: number,
  time: number,
  densityRadius: number
): SimulationStatistics {
  const N = particles.length;
  if (N === 0) {
    return {
      time,
      kineticEnergy: 0,
      potentialEnergy: 0,
      totalEnergy: 0,
      avgDensity: 0,
      maxLocalDensity: 0,
      centerOfMassX: 0,
      centerOfMassY: 0,
    };
  }

  const energy = computeEnergy(particles, G, softening);

  let totalMass = 0;
  let comX = 0;
  let comY = 0;

  for (let i = 0; i < N; i++) {
    totalMass += particles[i].mass;
    comX += particles[i].x * particles[i].mass;
    comY += particles[i].y * particles[i].mass;
  }
  comX /= totalMass;
  comY /= totalMass;

  let maxDensity = 0;
  const step = Math.max(1, Math.floor(N / 50));
  for (let i = 0; i < N; i += step) {
    const d = computeLocalDensity(particles, i, densityRadius);
    if (d > maxDensity) maxDensity = d;
  }

  let totalArea = 0;
  for (let i = 0; i < N; i++) {
    const dx = particles[i].x - comX;
    const dy = particles[i].y - comY;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (r > totalArea) totalArea = r;
  }
  const avgDensity = totalArea > 0 ? N / (Math.PI * totalArea * totalArea) : 0;

  return {
    time,
    kineticEnergy: energy.kinetic,
    potentialEnergy: energy.potential,
    totalEnergy: energy.total,
    avgDensity,
    maxLocalDensity: maxDensity,
    centerOfMassX: comX,
    centerOfMassY: comY,
  };
}

export function computeRadialDensityProfile(
  particles: Particle[],
  centerX: number,
  centerY: number,
  numBins: number,
  maxRadius: number
): { radius: number; density: number }[] {
  const bins = new Array(numBins).fill(0);
  const binWidth = maxRadius / numBins;

  for (let i = 0; i < particles.length; i++) {
    const dx = particles[i].x - centerX;
    const dy = particles[i].y - centerY;
    const r = Math.sqrt(dx * dx + dy * dy);
    const bin = Math.min(Math.floor(r / binWidth), numBins - 1);
    bins[bin]++;
  }

  const profile: { radius: number; density: number }[] = [];
  for (let i = 0; i < numBins; i++) {
    const rInner = i * binWidth;
    const rOuter = (i + 1) * binWidth;
    const area = Math.PI * (rOuter * rOuter - rInner * rInner);
    profile.push({
      radius: (rInner + rOuter) / 2,
      density: area > 0 ? bins[i] / area : 0,
    });
  }

  return profile;
}
