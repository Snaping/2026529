import type { Vector2D, MagnetConfig, FieldLine, Pole } from '@/types/magnetic';
import { calculateMagneticField, getPoles, getHorseshoePoles } from './MagneticField';

const RK4_STEP = 3;
const MAX_STEPS = 800;
const MIN_MAGNITUDE = 1e-15;

function rk4Step(
  point: Vector2D,
  magnet: MagnetConfig,
  direction: 1 | -1,
  h: number
): Vector2D {
  const f = (p: Vector2D): Vector2D => {
    const field = calculateMagneticField(p, magnet);
    if (field.magnitude < MIN_MAGNITUDE) {
      return { x: 0, y: 0 };
    }
    const scale = direction * h / field.magnitude;
    return {
      x: field.field.x * scale,
      y: field.field.y * scale
    };
  };
  
  const k1 = f(point);
  const k2 = f({ x: point.x + k1.x / 2, y: point.y + k1.y / 2 });
  const k3 = f({ x: point.x + k2.x / 2, y: point.y + k2.y / 2 });
  const k4 = f({ x: point.x + k3.x, y: point.y + k3.y });
  
  return {
    x: point.x + (k1.x + 2 * k2.x + 2 * k3.x + k4.x) / 6,
    y: point.y + (k1.y + 2 * k2.y + 2 * k3.y + k4.y) / 6
  };
}

function isInsideMagnet(point: Vector2D, magnet: MagnetConfig): boolean {
  const dx = point.x - magnet.position.x;
  const dy = point.y - magnet.position.y;
  
  const cos = Math.cos(-magnet.rotation);
  const sin = Math.sin(-magnet.rotation);
  
  const localX = dx * cos - dy * sin;
  const localY = dx * sin + dy * cos;
  
  const halfW = magnet.size.width / 2;
  const halfH = magnet.size.height / 2;
  
  if (magnet.type === 'horseshoe') {
    const inMainBody = Math.abs(localX) < halfW && localY > -halfH && localY < halfH * 0.5;
    const inLeftArm = localX < -halfW * 0.4 && localX > -halfW && localY < -halfH * 0.3 && localY > -halfH;
    const inRightArm = localX > halfW * 0.4 && localX < halfW && localY < -halfH * 0.3 && localY > -halfH;
    return inMainBody || inLeftArm || inRightArm;
  }
  
  return Math.abs(localX) < halfW && Math.abs(localY) < halfH;
}

function isOutOfBounds(point: Vector2D, width: number, height: number, margin: number = 50): boolean {
  return point.x < -margin || point.x > width + margin || 
         point.y < -margin || point.y > height + margin;
}

function isNearPole(point: Vector2D, poles: Pole[], excludePole: Pole, threshold: number = 25): boolean {
  for (const pole of poles) {
    if (pole === excludePole) continue;
    const dx = point.x - pole.position.x;
    const dy = point.y - pole.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < threshold) {
      return true;
    }
  }
  return false;
}

function generateStartPoints(pole: Pole, count: number, radius: number = 15): Vector2D[] {
  const points: Vector2D[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    points.push({
      x: pole.position.x + Math.cos(angle) * radius,
      y: pole.position.y + Math.sin(angle) * radius
    });
  }
  return points;
}

export function traceFieldLine(
  startPoint: Vector2D,
  startPole: Pole,
  magnet: MagnetConfig,
  canvasWidth: number,
  canvasHeight: number,
  direction: 1 | -1 = 1
): FieldLine {
  const poles = magnet.type === 'bar' ? getPoles(magnet) : getHorseshoePoles(magnet);
  const points: Vector2D[] = [{ ...startPoint }];
  let current = { ...startPoint };
  
  for (let i = 0; i < MAX_STEPS; i++) {
    current = rk4Step(current, magnet, direction, RK4_STEP);
    
    if (isOutOfBounds(current, canvasWidth, canvasHeight)) break;
    if (isInsideMagnet(current, magnet)) break;
    if (isNearPole(current, poles, startPole)) {
      points.push({ ...current });
      break;
    }
    
    const field = calculateMagneticField(current, magnet);
    if (field.magnitude < MIN_MAGNITUDE) break;
    
    points.push({ ...current });
  }
  
  return {
    points,
    startPole: startPole.type
  };
}

export function generateFieldLines(
  magnet: MagnetConfig,
  canvasWidth: number,
  canvasHeight: number,
  density: number = 12
): FieldLine[] {
  const poles = magnet.type === 'bar' ? getPoles(magnet) : getHorseshoePoles(magnet);
  const lines: FieldLine[] = [];
  const linesPerPole = Math.max(6, Math.floor(density));
  
  for (const pole of poles) {
    const startPoints = generateStartPoints(pole, linesPerPole);
    
    for (const startPoint of startPoints) {
      const direction = pole.type === 'N' ? 1 : -1;
      const line = traceFieldLine(startPoint, pole, magnet, canvasWidth, canvasHeight, direction);
      
      if (line.points.length > 5) {
        lines.push(line);
      }
    }
  }
  
  return lines;
}

export function generateFieldLineAnimation(
  line: FieldLine,
  progress: number
): Vector2D[] {
  const totalPoints = line.points.length;
  const visiblePoints = Math.floor(totalPoints * progress);
  return line.points.slice(0, Math.max(2, visiblePoints));
}
