import type { Particle, SceneType } from './physics';

function randomInSphere(radius: number): { x: number; y: number } {
  const r = radius * Math.cbrt(Math.random());
  const theta = Math.random() * 2 * Math.PI;
  return {
    x: r * Math.cos(theta),
    y: r * Math.sin(theta),
  };
}

function randomGaussian(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function createUniformSphere(N: number, R: number): Particle[] {
  const particles: Particle[] = [];

  for (let i = 0; i < N; i++) {
    const pos = randomInSphere(R);
    const pertX = randomGaussian() * R * 0.02;
    const pertY = randomGaussian() * R * 0.02;

    particles.push({
      x: pos.x + pertX,
      y: pos.y + pertY,
      vx: randomGaussian() * 0.1,
      vy: randomGaussian() * 0.1,
      ax: 0,
      ay: 0,
      mass: 1,
    });
  }

  return particles;
}

export function createDoubleHalo(N: number, R: number, separation: number): Particle[] {
  const particles: Particle[] = [];
  const halfN = Math.floor(N / 2);
  const haloR = R * 0.4;

  for (let h = 0; h < 2; h++) {
    const offsetX = h === 0 ? -separation / 2 : separation / 2;
    const dirX = h === 0 ? 1 : -1;

    for (let i = 0; i < halfN; i++) {
      const r = haloR * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;

      particles.push({
        x: offsetX + r * Math.cos(theta),
        y: r * Math.sin(theta),
        vx: dirX * 0.8 + randomGaussian() * 0.2,
        vy: randomGaussian() * 0.2,
        ax: 0,
        ay: 0,
        mass: 1,
      });
    }
  }

  return particles;
}

export function createCosmicWeb(N: number, R: number): Particle[] {
  const particles: Particle[] = [];
  const numFilaments = 4;
  const filamentParticles = Math.floor(N * 0.6);
  const bulkParticles = N - filamentParticles;

  for (let i = 0; i < bulkParticles; i++) {
    const pos = randomInSphere(R);
    particles.push({
      x: pos.x,
      y: pos.y,
      vx: randomGaussian() * 0.05,
      vy: randomGaussian() * 0.05,
      ax: 0,
      ay: 0,
      mass: 1,
    });
  }

  const perFilament = Math.floor(filamentParticles / numFilaments);
  for (let f = 0; f < numFilaments; f++) {
    const angle = (f / numFilaments) * 2 * Math.PI;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    for (let i = 0; i < perFilament; i++) {
      const t = (i / perFilament) * R * 0.9;
      const spread = R * 0.04;

      particles.push({
        x: t * dx + randomGaussian() * spread,
        y: t * dy + randomGaussian() * spread,
        vx: randomGaussian() * 0.05,
        vy: randomGaussian() * 0.05,
        ax: 0,
        ay: 0,
        mass: 1,
      });
    }
  }

  return particles;
}

export function createParticles(scene: SceneType, N: number, R: number): Particle[] {
  switch (scene) {
    case 'double-halo':
      return createDoubleHalo(N, R, R * 0.8);
    case 'cosmic-web':
      return createCosmicWeb(N, R);
    case 'uniform':
    default:
      return createUniformSphere(N, R);
  }
}
