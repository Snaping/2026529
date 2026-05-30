import type { MagnetConfig, Vector2D } from '@/types/magnetic';
import { getFieldAtPoint } from '@/physics/MagneticField';
import { COLORS } from '@/utils/colors';

export function drawCompass(
  ctx: CanvasRenderingContext2D,
  position: Vector2D,
  magnet: MagnetConfig,
  canvasWidth: number,
  canvasHeight: number,
  time: number
): { angle: number; magnitude: number } {
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  
  const positionedMagnet = {
    ...magnet,
    position: { x: centerX, y: centerY }
  };

  const field = getFieldAtPoint(position.x, position.y, positionedMagnet);
  const needleAngle = field.angle;
  const magnitude = field.magnitude * 1e12;

  ctx.save();
  ctx.translate(position.x, position.y);

  const outerRadius = 35;
  const innerRadius = 28;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 5;

  const baseGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, outerRadius);
  baseGradient.addColorStop(0, '#1e293b');
  baseGradient.addColorStop(0.7, '#0f172a');
  baseGradient.addColorStop(1, '#020617');

  ctx.fillStyle = baseGradient;
  ctx.beginPath();
  ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const inner = isMajor ? innerRadius - 8 : innerRadius - 4;
    const outer = innerRadius - 2;
    
    ctx.strokeStyle = isMajor ? 'rgba(148, 163, 184, 0.6)' : 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.fillStyle = COLORS.textMuted;
  ctx.font = 'bold 10px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -innerRadius + 12);
  ctx.fillText('S', 0, innerRadius - 12);
  ctx.fillText('E', innerRadius - 12, 0);
  ctx.fillText('W', -innerRadius + 12, 0);

  ctx.rotate(needleAngle);

  const needlePulse = 0.9 + Math.sin(time * 4) * 0.1;
  const needleLength = innerRadius - 8;

  ctx.shadowColor = COLORS.northPoleGlow;
  ctx.shadowBlur = 8 * needlePulse;

  const northGradient = ctx.createLinearGradient(0, 0, needleLength, 0);
  northGradient.addColorStop(0, '#1e3a8a');
  northGradient.addColorStop(0.5, COLORS.northPole);
  northGradient.addColorStop(1, '#60a5fa');

  ctx.fillStyle = northGradient;
  ctx.beginPath();
  ctx.moveTo(needleLength, 0);
  ctx.lineTo(-5, -6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = COLORS.southPoleGlow;
  ctx.shadowBlur = 8 * needlePulse;

  const southGradient = ctx.createLinearGradient(-needleLength, 0, 0, 0);
  southGradient.addColorStop(0, '#9a3412');
  southGradient.addColorStop(0.5, COLORS.southPole);
  southGradient.addColorStop(1, '#fb923c');

  ctx.fillStyle = southGradient;
  ctx.beginPath();
  ctx.moveTo(-needleLength, 0);
  ctx.lineTo(5, -6);
  ctx.lineTo(5, 6);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;

  const centerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 6);
  centerGradient.addColorStop(0, '#f1f5f9');
  centerGradient.addColorStop(0.5, '#94a3b8');
  centerGradient.addColorStop(1, '#475569');

  ctx.fillStyle = centerGradient;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();

  return { angle: needleAngle, magnitude };
}

export function drawFieldVector(
  ctx: CanvasRenderingContext2D,
  position: Vector2D,
  angle: number,
  magnitude: number,
  scale: number = 50
): void {
  const vectorLength = Math.min(scale, magnitude * 2);
  
  ctx.save();
  ctx.translate(position.x, position.y);
  ctx.rotate(angle);

  ctx.strokeStyle = COLORS.fieldLine;
  ctx.lineWidth = 2;
  ctx.shadowColor = COLORS.fieldLineGlow;
  ctx.shadowBlur = 6;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(vectorLength, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(vectorLength, 0);
  ctx.lineTo(vectorLength - 8, -5);
  ctx.lineTo(vectorLength - 8, 5);
  ctx.closePath();
  ctx.fillStyle = COLORS.fieldLine;
  ctx.fill();

  ctx.restore();
}
