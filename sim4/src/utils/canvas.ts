import type { Point } from '../kinematics/types';
import { ROD_WIDTH, JOINT_RADIUS, ROD_COLORS } from '../kinematics/types';

export const drawGrid = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gridSize: number = 50,
  origin: Point = { x: width / 2, y: height / 2 }
): void => {
  ctx.save();
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
  ctx.lineWidth = 1;

  for (let x = origin.x % gridSize; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = origin.y % gridSize; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(origin.x, 0);
  ctx.lineTo(origin.x, height);
  ctx.moveTo(0, origin.y);
  ctx.lineTo(width, origin.y);
  ctx.stroke();

  ctx.restore();
};

export const drawRod = (
  ctx: CanvasRenderingContext2D,
  start: Point,
  end: Point,
  color: string,
  width: number = ROD_WIDTH,
  hasCollision: boolean = false
): void => {
  const rodColor = hasCollision ? ROD_COLORS.collision : color;
  
  ctx.save();
  ctx.strokeStyle = rodColor;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.shadowColor = rodColor;
  ctx.shadowBlur = hasCollision ? 20 : 8;
  ctx.globalAlpha = hasCollision ? 0.8 : 1;

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.lineWidth = width + 4;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.globalCompositeOperation = 'destination-over';
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  ctx.restore();
};

export const drawJoint = (
  ctx: CanvasRenderingContext2D,
  position: Point,
  label?: string,
  radius: number = JOINT_RADIUS,
  showLabel: boolean = true
): void => {
  ctx.save();

  const gradient = ctx.createRadialGradient(
    position.x, position.y, 0,
    position.x, position.y, radius * 1.5
  );
  gradient.addColorStop(0, ROD_COLORS.joint);
  gradient.addColorStop(0.6, ROD_COLORS.joint);
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.beginPath();
  ctx.arc(position.x, position.y, radius * 1.5, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = ROD_COLORS.joint;
  ctx.fill();
  ctx.strokeStyle = ROD_COLORS.crank;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(position.x, position.y, radius * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = ROD_COLORS.crank;
  ctx.fill();

  if (showLabel && label) {
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(label, position.x, position.y - radius - 12);
  }

  ctx.restore();
};

export const drawTrace = (
  ctx: CanvasRenderingContext2D,
  points: Point[],
  color: string = ROD_COLORS.trace,
  maxPoints: number = 2000
): void => {
  if (points.length < 2) return;

  const displayPoints = points.length > maxPoints
    ? points.filter((_, i) => i % Math.ceil(points.length / maxPoints) === 0)
    : points;

  ctx.save();

  for (let i = 1; i < displayPoints.length; i++) {
    const alpha = i / displayPoints.length;
    const width = 2 + alpha * 2;
    
    ctx.beginPath();
    ctx.moveTo(displayPoints[i - 1].x, displayPoints[i - 1].y);
    ctx.lineTo(displayPoints[i].x, displayPoints[i].y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.3 + alpha * 0.7;
    ctx.stroke();
  }

  if (displayPoints.length > 0) {
    const lastPoint = displayPoints[displayPoints.length - 1];
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.globalAlpha = 1;
    ctx.fill();
  }

  ctx.restore();
};

export const drawVector = (
  ctx: CanvasRenderingContext2D,
  start: Point,
  vector: Point,
  color: string,
  scale: number = 1,
  label?: string
): void => {
  const end = {
    x: start.x + vector.x * scale,
    y: start.y + vector.y * scale,
  };

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 4;

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();

  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const headLength = 8;
  
  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - headLength * Math.cos(angle - Math.PI / 6),
    end.y - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - headLength * Math.cos(angle + Math.PI / 6),
    end.y - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.stroke();

  if (label) {
    ctx.font = '12px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, end.x, end.y - 10);
  }

  ctx.restore();
};

export const drawAngleMarker = (
  ctx: CanvasRenderingContext2D,
  center: Point,
  angle1: number,
  angle2: number,
  radius: number = 30,
  color: string = 'rgba(6, 182, 212, 0.6)'
): void => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, angle1, angle2, angle2 < angle1);
  ctx.stroke();

  ctx.restore();
};

export const drawCollisionMarker = (
  ctx: CanvasRenderingContext2D,
  point: Point,
  time: number
): void => {
  const pulseRadius = 15 + Math.sin(time * 8) * 5;
  
  ctx.save();
  
  const gradient = ctx.createRadialGradient(
    point.x, point.y, 0,
    point.x, point.y, pulseRadius * 2
  );
  gradient.addColorStop(0, 'rgba(239, 68, 68, 0.8)');
  gradient.addColorStop(0.5, 'rgba(239, 68, 68, 0.3)');
  gradient.addColorStop(1, 'rgba(239, 68, 68, 0)');

  ctx.beginPath();
  ctx.arc(point.x, point.y, pulseRadius * 2, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(point.x, point.y, pulseRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#EF4444';
  ctx.shadowColor = '#EF4444';
  ctx.shadowBlur = 20;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', point.x, point.y);

  ctx.restore();
};

export const worldToScreen = (
  point: Point,
  origin: Point,
  scale: number
): Point => ({
  x: origin.x + point.x * scale,
  y: origin.y - point.y * scale,
});

export const screenToWorld = (
  point: Point,
  origin: Point,
  scale: number
): Point => ({
  x: (point.x - origin.x) / scale,
  y: (origin.y - point.y) / scale,
});
