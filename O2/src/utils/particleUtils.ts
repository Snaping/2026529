import type { Particle, ParticleType } from '../types/photosynthesis';
import { PARTICLE_CONFIGS } from '../types/photosynthesis';

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};

export const createParticle = (
  type: ParticleType,
  x: number,
  y: number,
  path: { x: number; y: number }[] = [],
  maxLife: number = 600
): Particle => {
  const config = PARTICLE_CONFIGS[type];
  return {
    id: generateId(),
    type,
    x,
    y,
    vx: 0,
    vy: 0,
    opacity: 1,
    size: config.size,
    color: config.color,
    life: 0,
    maxLife,
    path,
    pathIndex: 0,
    rotation: Math.random() * Math.PI * 2,
    pulsePhase: Math.random() * Math.PI * 2,
  };
};

export const createPath = (points: { x: number; y: number }[]): { x: number; y: number }[] => {
  const path: { x: number; y: number }[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const steps = 30;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      path.push({
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t,
      });
    }
  }
  return path;
};

export const getRandomOffset = (range: number): number => {
  return (Math.random() - 0.5) * range;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

export const easeInOutQuad = (t: number): number => {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

export const getParticleLabel = (type: ParticleType): string => {
  return PARTICLE_CONFIGS[type].formula;
};

export const drawParticle = (
  ctx: CanvasRenderingContext2D,
  particle: Particle,
  showLabel: boolean,
  time: number
): void => {
  const { x, y, size, color, type, opacity, rotation, pulsePhase } = particle;
  const pulse = 1 + Math.sin(time * 0.003 + pulsePhase) * 0.15;
  const actualSize = size * pulse;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation + time * 0.001);
  ctx.globalAlpha = opacity;

  ctx.shadowColor = color;
  ctx.shadowBlur = 10;

  switch (type) {
    case 'h2o':
      drawWaterMolecule(ctx, actualSize, color);
      break;
    case 'o2':
      drawOxygenMolecule(ctx, actualSize, color);
      break;
    case 'co2':
      drawCO2Molecule(ctx, actualSize, color);
      break;
    case 'atp':
      drawATPMolecule(ctx, actualSize, color);
      break;
    case 'nadph':
      drawNADPHMolecule(ctx, actualSize, color);
      break;
    case 'glucose':
      drawGlucoseMolecule(ctx, actualSize, color);
      break;
    case 'sunlight':
      drawSunlight(ctx, actualSize, color, time);
      break;
    case 'adp':
      drawADPMolecule(ctx, actualSize, color);
      break;
    case 'pi':
      drawPhosphate(ctx, actualSize, color);
      break;
    default:
      drawCircle(ctx, actualSize, color);
  }

  ctx.restore();

  if (showLabel) {
    ctx.save();
    ctx.globalAlpha = opacity * 0.9;
    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f2937';
    ctx.fillText(getParticleLabel(type), x, y + actualSize + 12);
    ctx.restore();
  }
};

const drawCircle = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  ctx.beginPath();
  ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
};

const drawWaterMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 3;
  ctx.beginPath();
  ctx.arc(0, -r * 0.5, r * 0.8, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r, r * 0.5, r * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r, r * 0.5, r * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.2);
  ctx.lineTo(-r * 0.7, r * 0.3);
  ctx.moveTo(0, -r * 0.2);
  ctx.lineTo(r * 0.7, r * 0.3);
  ctx.stroke();
};

const drawOxygenMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 3;
  ctx.beginPath();
  ctx.arc(-r * 0.6, 0, r * 0.8, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.6, 0, r * 0.8, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, -r * 0.2);
  ctx.lineTo(r * 0.2, -r * 0.2);
  ctx.moveTo(-r * 0.2, r * 0.2);
  ctx.lineTo(r * 0.2, r * 0.2);
  ctx.stroke();
};

const drawCO2Molecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 3;
  ctx.beginPath();
  ctx.arc(-r, 0, r * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
  ctx.fillStyle = '#374151';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r, 0, r * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, -r * 0.2);
  ctx.lineTo(-r * 0.1, -r * 0.2);
  ctx.moveTo(-r * 0.4, r * 0.2);
  ctx.lineTo(-r * 0.1, r * 0.2);
  ctx.moveTo(r * 0.1, -r * 0.2);
  ctx.lineTo(r * 0.4, -r * 0.2);
  ctx.moveTo(r * 0.1, r * 0.2);
  ctx.lineTo(r * 0.4, r * 0.2);
  ctx.stroke();
};

const drawATPMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
    const px = Math.cos(angle) * r * 0.5;
    const py = Math.sin(angle) * r * 0.5;
    ctx.moveTo(px + r * 0.3, py);
    ctx.arc(px, py, r * 0.3, 0, Math.PI * 2);
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1;
  ctx.stroke();
};

const drawNADPHMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = Math.cos(angle) * r * 0.6;
    const py = Math.sin(angle) * r * 0.6;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#5b21b6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
};

const drawGlucoseMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = Math.cos(angle) * r * 0.7;
    const py = Math.sin(angle) * r * 0.7;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#be185d';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const px = Math.cos(angle) * r * 0.9;
    const py = Math.sin(angle) * r * 0.9;
    ctx.beginPath();
    ctx.arc(px, py, r * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
  }
};

const drawSunlight = (
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  time: number
): void => {
  const r = size / 2;
  const rays = 8;
  ctx.save();
  ctx.rotate(time * 0.002);

  for (let i = 0; i < rays; i++) {
    const angle = (i * Math.PI * 2) / rays;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * r * 0.5, Math.sin(angle) * r * 0.5);
    ctx.lineTo(Math.cos(angle) * r * 1.2, Math.sin(angle) * r * 1.2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.6);
  gradient.addColorStop(0, '#fef9c3');
  gradient.addColorStop(0.5, color);
  gradient.addColorStop(1, '#f59e0b');
  ctx.fillStyle = gradient;
  ctx.fill();
};

const drawADPMolecule = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 2;
  ctx.beginPath();
  for (let i = 0; i < 2; i++) {
    const px = (i - 0.5) * r * 0.6;
    ctx.moveTo(px + r * 0.25, 0);
    ctx.arc(px, 0, r * 0.25, 0, Math.PI * 2);
  }
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 1;
  ctx.stroke();
};

const drawPhosphate = (ctx: CanvasRenderingContext2D, size: number, color: string): void => {
  const r = size / 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#9a3412';
  ctx.lineWidth = 1.5;
  ctx.stroke();
};

export const drawGlow = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  intensity: number = 0.3
): void => {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.3, color + Math.floor(intensity * 128).toString(16).padStart(2, '0'));
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};
