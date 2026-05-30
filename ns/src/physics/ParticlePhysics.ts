import type { Particle, MagnetConfig } from '@/types/magnetic';
import { getFieldAtPoint, calculateFieldGradient } from './MagneticField';

const PARTICLE_MIN_SIZE = 1;
const PARTICLE_MAX_SIZE = 3;
const MAX_PARTICLE_SPEED = 2.5;
const BROWNIAN_FORCE = 0.15;

export function createParticle(
  id: number,
  canvasWidth: number,
  canvasHeight: number,
  magnet: MagnetConfig
): Particle {
  let x: number, y: number;
  let attempts = 0;
  
  do {
    x = Math.random() * canvasWidth;
    y = Math.random() * canvasHeight;
    attempts++;
    
    const dx = x - magnet.position.x;
    const dy = y - magnet.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 80) break;
  } while (attempts < 50);
  
  const field = getFieldAtPoint(x, y, magnet);
  
  return {
    id,
    x,
    y,
    vx: Math.cos(field.angle) * 0.5,
    vy: Math.sin(field.angle) * 0.5,
    angle: field.angle,
    size: PARTICLE_MIN_SIZE + Math.random() * (PARTICLE_MAX_SIZE - PARTICLE_MIN_SIZE),
    age: Math.random() * 200,
    maxAge: 400 + Math.random() * 400
  };
}

export function updateParticle(
  particle: Particle,
  magnet: MagnetConfig,
  canvasWidth: number,
  canvasHeight: number,
  speedMultiplier: number = 1,
  dt: number = 1
): Particle {
  const field = getFieldAtPoint(particle.x, particle.y, magnet);
  const gradient = calculateFieldGradient({ x: particle.x, y: particle.y }, magnet);
  
  const fieldForce = 0.15 * field.magnitude * 1e10;
  const clampedFieldForce = Math.min(fieldForce, 0.8);
  
  const ax = Math.cos(field.angle) * clampedFieldForce + gradient.dx * 0.005;
  const ay = Math.sin(field.angle) * clampedFieldForce + gradient.dy * 0.005;
  
  const brownianX = (Math.random() - 0.5) * BROWNIAN_FORCE;
  const brownianY = (Math.random() - 0.5) * BROWNIAN_FORCE;
  
  let newVx = particle.vx + ax * dt + brownianX;
  let newVy = particle.vy + ay * dt + brownianY;
  
  const speed = Math.sqrt(newVx * newVx + newVy * newVy);
  if (speed > MAX_PARTICLE_SPEED) {
    const scale = MAX_PARTICLE_SPEED / speed;
    newVx *= scale;
    newVy *= scale;
  }
  
  newVx *= 0.96;
  newVy *= 0.96;
  
  let newX = particle.x + newVx * speedMultiplier * dt;
  let newY = particle.y + newVy * speedMultiplier * dt;
  
  const dx = newX - magnet.position.x;
  const dy = newY - magnet.position.y;
  const distToCenter = Math.sqrt(dx * dx + dy * dy);
  
  if (distToCenter < 50) {
    const pushForce = (50 - distToCenter) / 50;
    newX += (dx / distToCenter) * pushForce * 3;
    newY += (dy / distToCenter) * pushForce * 3;
  }
  
  if (newX < 0) newX = canvasWidth;
  if (newX > canvasWidth) newX = 0;
  if (newY < 0) newY = canvasHeight;
  if (newY > canvasHeight) newY = 0;
  
  const targetAngle = Math.atan2(newVy, newVx);
  let angleDiff = targetAngle - particle.angle;
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
  const newAngle = particle.angle + angleDiff * 0.15;
  
  const newAge = particle.age + dt;
  
  if (newAge > particle.maxAge) {
    return createParticle(particle.id, canvasWidth, canvasHeight, magnet);
  }
  
  return {
    ...particle,
    x: newX,
    y: newY,
    vx: newVx,
    vy: newVy,
    angle: newAngle,
    age: newAge
  };
}

export function initParticles(
  count: number,
  canvasWidth: number,
  canvasHeight: number,
  magnet: MagnetConfig
): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push(createParticle(i, canvasWidth, canvasHeight, magnet));
  }
  return particles;
}

export function updateParticles(
  particles: Particle[],
  magnet: MagnetConfig,
  canvasWidth: number,
  canvasHeight: number,
  speedMultiplier: number = 1,
  dt: number = 1
): Particle[] {
  return particles.map(p => 
    updateParticle(p, magnet, canvasWidth, canvasHeight, speedMultiplier, dt)
  );
}
