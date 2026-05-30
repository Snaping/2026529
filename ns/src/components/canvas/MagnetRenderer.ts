import type { MagnetConfig } from '@/types/magnetic';
import { COLORS } from '@/utils/colors';

export function drawBarMagnet(
  ctx: CanvasRenderingContext2D,
  magnet: MagnetConfig,
  time: number
): void {
  ctx.save();
  ctx.translate(magnet.position.x, magnet.position.y);
  ctx.rotate(magnet.rotation);

  const { width, height } = magnet.size;
  const halfW = width / 2;
  const halfH = height / 2;
  const cornerRadius = 8;

  const northGlow = 15 + Math.sin(time * 2) * 5;
  const southGlow = 15 + Math.sin(time * 2 + Math.PI) * 5;

  const northGradient = ctx.createRadialGradient(0, -halfH * 0.5, 0, 0, -halfH * 0.5, halfH);
  northGradient.addColorStop(0, COLORS.northPole);
  northGradient.addColorStop(0.7, '#1d4ed8');
  northGradient.addColorStop(1, '#1e3a8a');

  const southGradient = ctx.createRadialGradient(0, halfH * 0.5, 0, 0, halfH * 0.5, halfH);
  southGradient.addColorStop(0, COLORS.southPole);
  southGradient.addColorStop(0.7, '#ea580c');
  southGradient.addColorStop(1, '#9a3412');

  ctx.shadowColor = COLORS.northPole;
  ctx.shadowBlur = northGlow;
  ctx.fillStyle = northGradient;
  ctx.beginPath();
  ctx.roundRect(-halfW, -halfH, width, height / 2, [cornerRadius, cornerRadius, 0, 0]);
  ctx.fill();

  ctx.shadowColor = COLORS.southPole;
  ctx.shadowBlur = southGlow;
  ctx.fillStyle = southGradient;
  ctx.beginPath();
  ctx.roundRect(-halfW, 0, width, height / 2, [0, 0, cornerRadius, cornerRadius]);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-halfW, -halfH, width, height, cornerRadius);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'bold 20px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -halfH * 0.5);
  ctx.fillText('S', 0, halfH * 0.5);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-halfW + 10, 0);
  ctx.lineTo(halfW - 10, 0);
  ctx.stroke();

  ctx.restore();
}

export function drawHorseshoeMagnet(
  ctx: CanvasRenderingContext2D,
  magnet: MagnetConfig,
  time: number
): void {
  ctx.save();
  ctx.translate(magnet.position.x, magnet.position.y);
  ctx.rotate(magnet.rotation);

  const { width, height } = magnet.size;
  const armWidth = width * 0.25;
  const armHeight = height * 0.6;
  const bendRadius = width * 0.3;
  const cornerRadius = 6;

  const northGlow = 15 + Math.sin(time * 2) * 5;
  const southGlow = 15 + Math.sin(time * 2 + Math.PI) * 5;

  const leftX = -width * 0.35;
  const rightX = width * 0.35;
  const topY = -height * 0.4;
  const bottomY = height * 0.2;

  ctx.shadowColor = COLORS.northPole;
  ctx.shadowBlur = northGlow;
  const northGradient = ctx.createLinearGradient(leftX, topY, leftX, bottomY);
  northGradient.addColorStop(0, COLORS.northPole);
  northGradient.addColorStop(0.5, '#1d4ed8');
  northGradient.addColorStop(1, '#1e40af');

  ctx.fillStyle = northGradient;
  ctx.beginPath();
  ctx.roundRect(leftX - armWidth / 2, topY, armWidth, armHeight, cornerRadius);
  ctx.fill();

  ctx.shadowColor = COLORS.southPole;
  ctx.shadowBlur = southGlow;
  const southGradient = ctx.createLinearGradient(rightX, topY, rightX, bottomY);
  southGradient.addColorStop(0, COLORS.southPole);
  southGradient.addColorStop(0.5, '#ea580c');
  southGradient.addColorStop(1, '#c2410c');

  ctx.fillStyle = southGradient;
  ctx.beginPath();
  ctx.roundRect(rightX - armWidth / 2, topY, armWidth, armHeight, cornerRadius);
  ctx.fill();

  ctx.shadowBlur = 10;
  ctx.shadowColor = 'rgba(100, 116, 139, 0.5)';
  const bendGradient = ctx.createLinearGradient(0, bottomY - 5, 0, bottomY + bendRadius);
  bendGradient.addColorStop(0, '#475569');
  bendGradient.addColorStop(0.5, '#334155');
  bendGradient.addColorStop(1, '#1e293b');

  ctx.fillStyle = bendGradient;
  ctx.beginPath();
  ctx.moveTo(leftX - armWidth / 2, bottomY);
  ctx.lineTo(rightX + armWidth / 2, bottomY);
  ctx.arc(rightX + armWidth / 2, bottomY + bendRadius * 0.5, bendRadius * 0.5, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(leftX - armWidth / 2, bottomY + bendRadius);
  ctx.arc(leftX - armWidth / 2, bottomY + bendRadius * 0.5, bendRadius * 0.5, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(leftX - armWidth / 2, topY, armWidth, armHeight, cornerRadius);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(rightX - armWidth / 2, topY, armWidth, armHeight, cornerRadius);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'bold 18px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', leftX, topY + armHeight * 0.3);
  ctx.fillText('S', rightX, topY + armHeight * 0.3);

  ctx.restore();
}

export function drawMagnet(
  ctx: CanvasRenderingContext2D,
  magnet: MagnetConfig,
  time: number
): void {
  if (magnet.type === 'bar') {
    drawBarMagnet(ctx, magnet, time);
  } else {
    drawHorseshoeMagnet(ctx, magnet, time);
  }
}
