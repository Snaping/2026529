import { Vector2D, CelestialBody, LagrangePoint, TestParticle, Star } from '../types/simulation';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  zoom: number;
  time: number;
}

export function worldToScreen(
  pos: Vector2D,
  ctx: RenderContext
): { x: number; y: number } {
  const scale = ctx.scale * ctx.zoom;
  return {
    x: ctx.width / 2 + (pos.x + ctx.offsetX) * scale,
    y: ctx.height / 2 - (pos.y + ctx.offsetY) * scale,
  };
}

export function screenToWorld(
  screenX: number,
  screenY: number,
  ctx: RenderContext
): Vector2D {
  const scale = ctx.scale * ctx.zoom;
  return {
    x: (screenX - ctx.width / 2) / scale - ctx.offsetX,
    y: -(screenY - ctx.height / 2) / scale - ctx.offsetY,
  };
}

export function drawStars(ctx: RenderContext, stars: Star[]) {
  stars.forEach((star) => {
    ctx.ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
    ctx.ctx.beginPath();
    ctx.ctx.arc(star.x % ctx.width, star.y % ctx.height, star.size, 0, Math.PI * 2);
    ctx.ctx.fill();
  });
}

export function drawBackground(ctx: RenderContext) {
  const gradient = ctx.ctx.createRadialGradient(
    ctx.width / 2,
    ctx.height / 2,
    0,
    ctx.width / 2,
    ctx.height / 2,
    Math.max(ctx.width, ctx.height)
  );
  gradient.addColorStop(0, '#0a1628');
  gradient.addColorStop(0.5, '#0d1f3c');
  gradient.addColorStop(1, '#050a14');
  ctx.ctx.fillStyle = gradient;
  ctx.ctx.fillRect(0, 0, ctx.width, ctx.height);
}

export function drawCelestialBody(ctx: RenderContext, body: CelestialBody) {
  const pos = worldToScreen(body.position, ctx);

  if (!isFinite(pos.x) || !isFinite(pos.y)) return;

  const radius = Math.max(1, body.radius * Math.sqrt(ctx.zoom));

  const glowRadius = radius * 2;
  const glow = ctx.ctx.createRadialGradient(
    pos.x,
    pos.y,
    radius * 0.5,
    pos.x,
    pos.y,
    glowRadius
  );
  glow.addColorStop(0, body.glowColor);
  glow.addColorStop(1, 'transparent');
  ctx.ctx.fillStyle = glow;
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, glowRadius, 0, Math.PI * 2);
  ctx.ctx.fill();

  const bodyGradient = ctx.ctx.createRadialGradient(
    pos.x - radius * 0.3,
    pos.y - radius * 0.3,
    0,
    pos.x,
    pos.y,
    radius
  );
  bodyGradient.addColorStop(0, lightenColor(body.color, 30));
  bodyGradient.addColorStop(0.7, body.color);
  bodyGradient.addColorStop(1, darkenColor(body.color, 30));

  ctx.ctx.fillStyle = bodyGradient;
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.ctx.fill();

  if (body.id === 'earth' && ctx.zoom >= 0.8) {
    ctx.ctx.strokeStyle = 'rgba(100, 180, 255, 0.3)';
    ctx.ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.ctx.beginPath();
      ctx.ctx.ellipse(
        pos.x,
        pos.y,
        radius * 0.8,
        radius * 0.25 * Math.abs(i),
        0,
        0,
        Math.PI * 2
      );
      ctx.ctx.stroke();
    }
  }
}

export function drawMoonOrbit(ctx: RenderContext) {
  const centerX = ctx.width / 2;
  const centerY = ctx.height / 2;
  const orbitRadius = ctx.scale * ctx.zoom;

  ctx.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.ctx.lineWidth = 1;
  ctx.ctx.setLineDash([5, 5]);
  ctx.ctx.beginPath();
  ctx.ctx.arc(centerX, centerY, orbitRadius, 0, Math.PI * 2);
  ctx.ctx.stroke();
  ctx.ctx.setLineDash([]);
}

export function drawLagrangePoint(
  ctx: RenderContext,
  point: LagrangePoint,
  isSelected: boolean,
  showLabel: boolean
) {
  const pos = worldToScreen(point.position, ctx);

  if (!isFinite(pos.x) || !isFinite(pos.y)) return;

  const pulse = 1 + Math.sin(ctx.time * 0.003) * 0.2;
  const baseRadius = isSelected ? 10 : 6;
  const radius = Math.max(1, baseRadius * pulse * Math.sqrt(ctx.zoom));

  const glow = ctx.ctx.createRadialGradient(
    pos.x,
    pos.y,
    0,
    pos.x,
    pos.y,
    radius * 3
  );
  glow.addColorStop(0, isSelected ? 'rgba(255, 215, 0, 0.6)' : 'rgba(255, 215, 0, 0.3)');
  glow.addColorStop(1, 'transparent');
  ctx.ctx.fillStyle = glow;
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, radius * 3, 0, Math.PI * 2);
  ctx.ctx.fill();

  ctx.ctx.fillStyle = point.stability === 'stable' ? '#4ade80' : '#ffd700';
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.ctx.fill();

  ctx.ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.5)';
  ctx.ctx.lineWidth = isSelected ? 2 : 1;
  ctx.ctx.stroke();

  if (showLabel) {
    ctx.ctx.fillStyle = '#ffffff';
    ctx.ctx.font = `bold ${12 * Math.sqrt(ctx.zoom)}px 'Courier New', monospace`;
    ctx.ctx.textAlign = 'center';
    ctx.ctx.fillText(point.label, pos.x, pos.y - radius - 8);

    const stabilityColor = point.stability === 'stable' ? '#4ade80' : '#f87171';
    ctx.ctx.fillStyle = stabilityColor;
    ctx.ctx.font = `${9 * Math.sqrt(ctx.zoom)}px sans-serif`;
    ctx.ctx.fillText(
      point.stability === 'stable' ? '● 稳定' : '○ 不稳定',
      pos.x,
      pos.y - radius - 20
    );
  }
}

export function drawParticleTrail(ctx: RenderContext, particle: TestParticle) {
  if (particle.trail.length < 2) return;

  ctx.ctx.lineWidth = 1.5;
  ctx.ctx.lineCap = 'round';
  ctx.ctx.lineJoin = 'round';

  for (let i = 1; i < particle.trail.length; i++) {
    const alpha = i / particle.trail.length;
    const prevPos = worldToScreen(particle.trail[i - 1], ctx);
    const currPos = worldToScreen(particle.trail[i], ctx);

    ctx.ctx.strokeStyle = hexToRgba(particle.color, alpha * 0.8);
    ctx.ctx.beginPath();
    ctx.ctx.moveTo(prevPos.x, prevPos.y);
    ctx.ctx.lineTo(currPos.x, currPos.y);
    ctx.ctx.stroke();
  }
}

export function drawParticle(ctx: RenderContext, particle: TestParticle) {
  const pos = worldToScreen(particle.position, ctx);

  if (!isFinite(pos.x) || !isFinite(pos.y)) return;

  const radius = Math.max(1, 3 * Math.sqrt(ctx.zoom));

  const glow = ctx.ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, radius * 3);
  glow.addColorStop(0, hexToRgba(particle.color, 0.8));
  glow.addColorStop(1, 'transparent');
  ctx.ctx.fillStyle = glow;
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, radius * 3, 0, Math.PI * 2);
  ctx.ctx.fill();

  ctx.ctx.fillStyle = particle.color;
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.ctx.fill();

  ctx.ctx.fillStyle = '#ffffff';
  ctx.ctx.beginPath();
  ctx.ctx.arc(pos.x - radius * 0.3, pos.y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
  ctx.ctx.fill();
}

export function drawGrid(ctx: RenderContext) {
  const gridSpacing = 0.2;
  const gridScale = ctx.scale * ctx.zoom;

  ctx.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.ctx.lineWidth = 1;

  const startX = Math.floor(-ctx.width / 2 / gridScale - ctx.offsetX);
  const endX = Math.ceil(ctx.width / 2 / gridScale - ctx.offsetX);
  const startY = Math.floor(-ctx.height / 2 / gridScale - ctx.offsetY);
  const endY = Math.ceil(ctx.height / 2 / gridScale - ctx.offsetY);

  for (let x = startX; x <= endX; x += gridSpacing) {
    const screenX = ctx.width / 2 + (x + ctx.offsetX) * gridScale;
    ctx.ctx.beginPath();
    ctx.ctx.moveTo(screenX, 0);
    ctx.ctx.lineTo(screenX, ctx.height);
    ctx.ctx.stroke();
  }

  for (let y = startY; y <= endY; y += gridSpacing) {
    const screenY = ctx.height / 2 - (y + ctx.offsetY) * gridScale;
    ctx.ctx.beginPath();
    ctx.ctx.moveTo(0, screenY);
    ctx.ctx.lineTo(ctx.width, screenY);
    ctx.ctx.stroke();
  }
}

export function drawInfoText(ctx: RenderContext, text: string, x: number, y: number) {
  ctx.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.ctx.fillRect(x - 5, y - 15, ctx.ctx.measureText(text).width + 10, 22);
  ctx.ctx.fillStyle = '#e8f4ff';
  ctx.ctx.font = '12px monospace';
  ctx.ctx.textAlign = 'left';
  ctx.ctx.fillText(text, x, y);
}

function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00ff) + amt);
  const B = Math.min(255, (num & 0x0000ff) + amt);
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

function darkenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00ff) - amt);
  const B = Math.max(0, (num & 0x0000ff) - amt);
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
