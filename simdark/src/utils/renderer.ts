import type { Particle } from './physics';

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
}

let stars: Star[] = [];

export function generateStars(count: number, width: number, height: number): Star[] {
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.3,
      brightness: Math.random() * 0.5 + 0.1,
    });
  }
  return stars;
}

function densityToColor(density: number, maxDensity: number): string {
  const t = Math.min(density / (maxDensity * 0.3 + 0.001), 1);

  if (t < 0.15) {
    const s = t / 0.15;
    const r = Math.floor(15 + s * 10);
    const g = Math.floor(30 + s * 40);
    const b = Math.floor(60 + s * 50);
    return `rgb(${r},${g},${b})`;
  } else if (t < 0.4) {
    const s = (t - 0.15) / 0.25;
    const r = Math.floor(25 + s * 30);
    const g = Math.floor(70 + s * 80);
    const b = Math.floor(110 + s * 80);
    return `rgb(${r},${g},${b})`;
  } else if (t < 0.7) {
    const s = (t - 0.4) / 0.3;
    const r = Math.floor(55 + s * 200);
    const g = Math.floor(150 + s * 80);
    const b = Math.floor(190 + s * 65);
    return `rgb(${r},${g},${b})`;
  } else {
    const s = (t - 0.7) / 0.3;
    const r = Math.floor(255);
    const g = Math.floor(230 + s * 25);
    const b = Math.floor(255);
    return `rgb(${r},${g},${b})`;
  }
}

function speedToSize(vx: number, vy: number): number {
  const speed = Math.sqrt(vx * vx + vy * vy);
  return Math.max(1.2, Math.min(3.5, 1.5 + speed * 0.8));
}

export function computeParticleDensity(
  particles: Particle[],
  gridWidth: number,
  gridHeight: number,
  cellSize: number
): Float32Array {
  const cols = Math.ceil(gridWidth / cellSize);
  const rows = Math.ceil(gridHeight / cellSize);
  const density = new Float32Array(cols * rows);

  for (let i = 0; i < particles.length; i++) {
    const col = Math.floor((particles[i].x + gridWidth / 2) / cellSize);
    const row = Math.floor((particles[i].y + gridHeight / 2) / cellSize);
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      density[row * cols + col] += particles[i].mass;
    }
  }

  return density;
}

export function renderBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) * 0.7
  );
  gradient.addColorStop(0, '#0d1225');
  gradient.addColorStop(0.5, '#080c18');
  gradient.addColorStop(1, '#040610');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 200, 255, ${star.brightness})`;
    ctx.fill();
  }
}

export function renderParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  camera: Camera,
  canvasWidth: number,
  canvasHeight: number,
  localDensities: Float32Array | null,
  densityGridCols: number,
  densityCellSize: number
): void {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const halfW = canvasWidth / 2;
  const halfH = canvasHeight / 2;

  let maxDens = 0;
  if (localDensities) {
    for (let i = 0; i < localDensities.length; i++) {
      if (localDensities[i] > maxDens) maxDens = localDensities[i];
    }
  }

  for (let i = 0; i < particles.length; i++) {
    const sx = (particles[i].x - camera.x) * camera.zoom + cx;
    const sy = (particles[i].y - camera.y) * camera.zoom + cy;

    if (sx < -20 || sx > canvasWidth + 20 || sy < -20 || sy > canvasHeight + 20) continue;

    let density = 0;
    if (localDensities && densityGridCols > 0 && densityCellSize > 0) {
      const col = Math.floor((particles[i].x + halfW) / densityCellSize);
      const row = Math.floor((particles[i].y + halfH) / densityCellSize);
      if (col >= 0 && col < densityGridCols && row >= 0) {
        const idx = row * densityGridCols + col;
        if (idx < localDensities.length) {
          density = localDensities[idx];
        }
      }
    }

    const color = densityToColor(density, maxDens);
    const size = speedToSize(particles[i].vx, particles[i].vy) * Math.min(camera.zoom, 2);

    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    if (density > maxDens * 0.3 && maxDens > 0) {
      const glowSize = size * 3;
      const gradient = ctx.createRadialGradient(sx, sy, size * 0.5, sx, sy, glowSize);
      gradient.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ',0.3)'));
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(sx, sy, glowSize, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }
}

export function renderDensityProfile(
  ctx: CanvasRenderingContext2D,
  profile: { radius: number; density: number }[],
  x: number,
  y: number,
  width: number,
  height: number
): void {
  if (profile.length === 0) return;

  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 20, 0.9)';
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 6);
  ctx.fill();
  ctx.stroke();

  const padL = 35;
  const padR = 10;
  const padT = 25;
  const padB = 20;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  ctx.font = '10px Orbitron';
  ctx.fillStyle = 'rgba(0, 212, 255, 0.7)';
  ctx.fillText('ρ(r)', x + padL, y + 14);

  let maxDensity = 0;
  for (const p of profile) {
    if (p.density > maxDensity) maxDensity = p.density;
  }
  if (maxDensity === 0) maxDensity = 1;

  const maxR = profile[profile.length - 1].radius;

  ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x + padL, y + padT + plotH);
  ctx.lineTo(x + padL + plotW, y + padT + plotH);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + padL, y + padT);
  ctx.lineTo(x + padL, y + padT + plotH);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.8)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < profile.length; i++) {
    const px = x + padL + (profile[i].radius / maxR) * plotW;
    const py = y + padT + plotH - (profile[i].density / maxDensity) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255, 107, 53, 0.5)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  const r0 = maxR * 0.15;
  const rho0 = maxDensity;
  for (let i = 0; i <= 30; i++) {
    const r = (i / 30) * maxR;
    const rs = maxR * 0.3;
    const nfw = rho0 / ((r / rs) * Math.pow(1 + r / rs, 2));
    const px = x + padL + (r / maxR) * plotW;
    const py = y + padT + plotH - (Math.min(nfw, maxDensity) / maxDensity) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '8px Noto Sans SC';
  ctx.fillStyle = 'rgba(0, 212, 255, 0.5)';
  ctx.fillText('r', x + padL + plotW - 5, y + padT + plotH + 14);
  ctx.fillText('ρ', x + padL - 12, y + padT + 5);

  ctx.font = '7px Noto Sans SC';
  ctx.fillStyle = 'rgba(255, 107, 53, 0.6)';
  ctx.fillText('NFW', x + padL + plotW - 22, y + padT + 10);

  ctx.restore();
}
