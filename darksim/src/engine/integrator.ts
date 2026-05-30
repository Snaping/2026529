import type { Particle } from './particle';
import { computeForces } from './gravity';

export function leapfrogStep(
  particles: Particle[],
  dt: number,
  damping: number,
  G: number,
  softening: number,
): void {
  const halfDt = dt * 0.5;

  for (const p of particles) {
    p.vx += p.ax * halfDt;
    p.vy += p.ay * halfDt;
  }

  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  for (const p of particles) {
    p.vx *= damping;
    p.vy *= damping;
  }

  computeForces(particles, G, softening);

  for (const p of particles) {
    p.vx += p.ax * halfDt;
    p.vy += p.ay * halfDt;
  }
}
