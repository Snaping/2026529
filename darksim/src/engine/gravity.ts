import type { Particle } from './particle';

export function computeForces(
  particles: Particle[],
  G: number,
  softening: number,
): void {
  for (let i = 0; i < particles.length; i++) {
    particles[i].ax = 0;
    particles[i].ay = 0;
  }

  const softeningSq = softening * softening;

  for (let i = 0; i < particles.length; i++) {
    const pi = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      const pj = particles[j];

      const dx = pj.x - pi.x;
      const dy = pj.y - pi.y;
      const distSq = dx * dx + dy * dy + softeningSq;
      const dist = Math.sqrt(distSq);
      const forceMag = G * pi.mass * pj.mass / distSq;

      const fx = forceMag * dx / dist;
      const fy = forceMag * dy / dist;

      pi.ax += fx / pi.mass;
      pi.ay += fy / pi.mass;
      pj.ax -= fx / pj.mass;
      pj.ay -= fy / pj.mass;
    }
  }
}
