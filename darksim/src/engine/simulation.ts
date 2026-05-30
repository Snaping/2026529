import type { Particle } from './particle';
import { createParticle } from './particle';
import { computeForces } from './gravity';
import { leapfrogStep } from './integrator';
import { presets } from './presets';

export interface SimParams {
  G: number;
  softening: number;
  dt: number;
  damping: number;
  particleCount: number;
}

export interface SimStats {
  totalEnergy: number;
  avgSpeed: number;
  maxSpeed: number;
  clustering: number;
  particleCount: number;
  elapsedSteps: number;
}

export const DEFAULT_PARAMS: SimParams = {
  G: 1.0,
  softening: 10,
  dt: 0.5,
  damping: 0.999,
  particleCount: 200,
};

export class Simulation {
  particles: Particle[];
  params: SimParams;
  stats: SimStats;
  currentPresetIndex: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  private elapsedSteps: number;

  constructor(
    params: Partial<SimParams> = {},
    width: number = 800,
    height: number = 600,
  ) {
    this.params = { ...DEFAULT_PARAMS, ...params };
    this.width = width;
    this.height = height;
    this.centerX = width / 2;
    this.centerY = height / 2;
    this.currentPresetIndex = 0;
    this.elapsedSteps = 0;

    this.particles = presets[0].generate(width, height);
    computeForces(this.particles, this.params.G, this.params.softening);

    this.stats = this.computeStats();
  }

  step(): void {
    leapfrogStep(
      this.particles,
      this.params.dt,
      this.params.damping,
      this.params.G,
      this.params.softening,
    );
    this.elapsedSteps++;
    this.stats = this.computeStats();
  }

  reset(): void {
    this.elapsedSteps = 0;
    this.particles = presets[this.currentPresetIndex].generate(
      this.width,
      this.height,
    );
    computeForces(this.particles, this.params.G, this.params.softening);
    this.stats = this.computeStats();
  }

  setPreset(index: number): void {
    if (index >= 0 && index < presets.length) {
      this.currentPresetIndex = index;
      this.reset();
    }
  }

  addParticle(x: number, y: number, mass: number = 1): void {
    const p = createParticle(x, y, this.centerX, this.centerY, 0, 0, mass);
    this.particles.push(p);
  }

  applyForceAt(x: number, y: number, strength: number): void {
    for (const p of this.particles) {
      const dx = x - p.x;
      const dy = y - p.y;
      const distSq = dx * dx + dy * dy + this.params.softening * this.params.softening;
      const dist = Math.sqrt(distSq);
      const forceMag = strength / distSq;
      p.ax += forceMag * dx / dist;
      p.ay += forceMag * dy / dist;
    }
  }

  getStats(): SimStats {
    return this.stats;
  }

  private computeStats(): SimStats {
    const n = this.particles.length;
    if (n === 0) {
      return {
        totalEnergy: 0,
        avgSpeed: 0,
        maxSpeed: 0,
        clustering: 0,
        particleCount: 0,
        elapsedSteps: this.elapsedSteps,
      };
    }

    let totalKE = 0;
    let totalSpeed = 0;
    let maxSpeed = 0;

    for (const p of this.particles) {
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      totalKE += 0.5 * p.mass * speed * speed;
      totalSpeed += speed;
      if (speed > maxSpeed) maxSpeed = speed;
    }

    let cmx = 0;
    let cmy = 0;
    let totalMass = 0;
    for (const p of this.particles) {
      cmx += p.x * p.mass;
      cmy += p.y * p.mass;
      totalMass += p.mass;
    }
    if (totalMass > 0) {
      cmx /= totalMass;
      cmy /= totalMass;
    }

    this.centerX = cmx;
    this.centerY = cmy;

    let totalInvDist = 0;
    for (const p of this.particles) {
      const dx = p.x - cmx;
      const dy = p.y - cmy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      totalInvDist += 1 / (dist + 1);
    }

    return {
      totalEnergy: totalKE,
      avgSpeed: totalSpeed / n,
      maxSpeed,
      clustering: totalInvDist / n,
      particleCount: n,
      elapsedSteps: this.elapsedSteps,
    };
  }
}
