import type { Vector2D, MagnetConfig, FieldPoint, Pole } from '@/types/magnetic';

const MU0_OVER_4PI = 1e-7;

export function rotateVector(v: Vector2D, angle: number): Vector2D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos
  };
}

export function getPoles(magnet: MagnetConfig): Pole[] {
  const halfSep = magnet.poleSeparation / 2;
  const nLocal: Vector2D = { x: 0, y: -halfSep };
  const sLocal: Vector2D = { x: 0, y: halfSep };
  
  const nRotated = rotateVector(nLocal, magnet.rotation);
  const sRotated = rotateVector(sLocal, magnet.rotation);
  
  return [
    {
      position: {
        x: magnet.position.x + nRotated.x,
        y: magnet.position.y + nRotated.y
      },
      type: 'N',
      strength: magnet.strength
    },
    {
      position: {
        x: magnet.position.x + sRotated.x,
        y: magnet.position.y + sRotated.y
      },
      type: 'S',
      strength: magnet.strength
    }
  ];
}

export function getHorseshoePoles(magnet: MagnetConfig): Pole[] {
  const halfSep = magnet.poleSeparation / 2;
  const bendOffset = magnet.size.width * 0.3;
  
  const nLocal: Vector2D = { x: -bendOffset, y: -halfSep };
  const sLocal: Vector2D = { x: bendOffset, y: -halfSep };
  
  const nRotated = rotateVector(nLocal, magnet.rotation);
  const sRotated = rotateVector(sLocal, magnet.rotation);
  
  return [
    {
      position: {
        x: magnet.position.x + nRotated.x,
        y: magnet.position.y + nRotated.y
      },
      type: 'N',
      strength: magnet.strength
    },
    {
      position: {
        x: magnet.position.x + sRotated.x,
        y: magnet.position.y + sRotated.y
      },
      type: 'S',
      strength: magnet.strength
    }
  ];
}

export function calculateFieldFromDipole(
  point: Vector2D,
  dipolePos: Vector2D,
  dipoleMoment: Vector2D,
  strength: number
): Vector2D {
  const dx = point.x - dipolePos.x;
  const dy = point.y - dipolePos.y;
  const r = Math.sqrt(dx * dx + dy * dy);
  
  if (r < 10) {
    return { x: 0, y: 0 };
  }
  
  const r3 = Math.pow(r, 3);
  const r5 = Math.pow(r, 5);
  
  const mx = dipoleMoment.x * strength;
  const my = dipoleMoment.y * strength;
  
  const dotProduct = mx * dx + my * dy;
  
  const Bx = MU0_OVER_4PI * (3 * dotProduct * dx / r5 - mx / r3);
  const By = MU0_OVER_4PI * (3 * dotProduct * dy / r5 - my / r3);
  
  return { x: Bx, y: By };
}

export function calculateMagneticField(
  point: Vector2D,
  magnet: MagnetConfig
): FieldPoint {
  const poles = magnet.type === 'bar' ? getPoles(magnet) : getHorseshoePoles(magnet);
  
  let totalBx = 0;
  let totalBy = 0;
  
  for (const pole of poles) {
    const momentDir = pole.type === 'N' 
      ? rotateVector({ x: 0, y: -1 }, magnet.rotation)
      : rotateVector({ x: 0, y: 1 }, magnet.rotation);
    
    const field = calculateFieldFromDipole(
      point,
      pole.position,
      momentDir,
      pole.strength
    );
    
    totalBx += field.x * (pole.type === 'N' ? 1 : -1);
    totalBy += field.y * (pole.type === 'N' ? 1 : -1);
  }
  
  const magnitude = Math.sqrt(totalBx * totalBx + totalBy * totalBy);
  const angle = Math.atan2(totalBy, totalBx);
  
  return {
    position: point,
    field: { x: totalBx, y: totalBy },
    magnitude,
    angle
  };
}

export function getFieldAtPoint(
  x: number,
  y: number,
  magnet: MagnetConfig
): { Bx: number; By: number; magnitude: number; angle: number } {
  const result = calculateMagneticField({ x, y }, magnet);
  return {
    Bx: result.field.x,
    By: result.field.y,
    magnitude: result.magnitude,
    angle: result.angle
  };
}

export function calculateFieldGradient(
  point: Vector2D,
  magnet: MagnetConfig,
  delta: number = 1
): { dx: number; dy: number } {
  const f1 = calculateMagneticField({ x: point.x + delta, y: point.y }, magnet);
  const f2 = calculateMagneticField({ x: point.x - delta, y: point.y }, magnet);
  const f3 = calculateMagneticField({ x: point.x, y: point.y + delta }, magnet);
  const f4 = calculateMagneticField({ x: point.x, y: point.y - delta }, magnet);
  
  return {
    dx: (f1.magnitude - f2.magnitude) / (2 * delta),
    dy: (f3.magnitude - f4.magnitude) / (2 * delta)
  };
}
