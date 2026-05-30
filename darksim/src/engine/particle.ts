export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  mass: number;
  radius: number;
  hue: number;
}

let nextId = 0;

export function createParticle(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  vx: number = 0,
  vy: number = 0,
  mass: number = 1,
): Particle {
  const dx = x - centerX;
  const dy = y - centerY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);
  const t = Math.min(dist / maxDist, 1);
  const hue = 190 + t * (330 - 190);

  return {
    id: nextId++,
    x,
    y,
    vx,
    vy,
    ax: 0,
    ay: 0,
    mass,
    radius: Math.max(1.5, Math.sqrt(mass) * 1.5),
    hue,
  };
}

export function resetIdCounter(): void {
  nextId = 0;
}
