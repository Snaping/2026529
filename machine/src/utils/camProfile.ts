export type FollowerType = 'knife' | 'roller' | 'flat';
export type CamMotionLaw = 'uniform' | 'parabolic' | 'harmonic' | 'cycloidal' | 'polynomial5';

export interface CamParams {
  baseRadius: number;
  offset: number;
  rollerRadius: number;
  followerType: FollowerType;
  riseAngle: number;
  dwellAngle1: number;
  returnAngle: number;
  dwellAngle2: number;
  rise: number;
  riseLaw: CamMotionLaw;
  returnLaw: CamMotionLaw;
}

export function displacementByLaw(law: CamMotionLaw, delta: number, delta0: number, h: number): number {
  if (delta0 <= 0) return 0;
  const t = delta / delta0;
  switch (law) {
    case 'uniform':
      return h * t;
    case 'parabolic': {
      if (t <= 0.5) return 2 * h * t * t;
      return h - 2 * h * (1 - t) * (1 - t);
    }
    case 'harmonic':
      return (h / 2) * (1 - Math.cos(Math.PI * t));
    case 'cycloidal':
      return h * (t - (1 / (2 * Math.PI)) * Math.sin(2 * Math.PI * t));
    case 'polynomial5':
      return h * (10 * t * t * t - 15 * t * t * t * t + 6 * t * t * t * t * t);
    default:
      return 0;
  }
}

export function camFollowerDisplacement(delta: number, params: CamParams): number {
  const { riseAngle, dwellAngle1, returnAngle, rise, riseLaw, returnLaw } = params;
  const totalRiseEnd = riseAngle;
  const totalDwell1End = totalRiseEnd + dwellAngle1;
  const totalReturnEnd = totalDwell1End + returnAngle;

  if (delta <= totalRiseEnd) {
    return displacementByLaw(riseLaw, delta, riseAngle, rise);
  } else if (delta <= totalDwell1End) {
    return rise;
  } else if (delta <= totalReturnEnd) {
    return rise - displacementByLaw(returnLaw, delta - totalDwell1End, returnAngle, rise);
  } else {
    return 0;
  }
}

export function generateCamProfile(params: CamParams, steps: number = 360): Array<{ x: number; y: number }> {
  const { baseRadius, offset } = params;
  const profile: Array<{ x: number; y: number }> = [];
  const s0 = Math.sqrt(Math.max(0.001, baseRadius * baseRadius - offset * offset));

  for (let i = 0; i < steps; i++) {
    const delta = (2 * Math.PI * i) / steps;
    const s = camFollowerDisplacement(delta, params);
    const x = offset * Math.cos(delta) + (s0 + s) * Math.sin(delta);
    const y = -offset * Math.sin(delta) + (s0 + s) * Math.cos(delta);
    profile.push({ x, y });
  }

  return profile;
}

export function generateRollerProfile(theoreticalProfile: Array<{ x: number; y: number }>, rollerRadius: number): Array<{ x: number; y: number }> {
  const n = theoreticalProfile.length;
  const actual: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < n; i++) {
    const prev = theoreticalProfile[(i - 1 + n) % n];
    const curr = theoreticalProfile[i];
    const next = theoreticalProfile[(i + 1) % n];

    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.0001) {
      actual.push({ x: curr.x, y: curr.y });
      continue;
    }
    const nx = -dy / len;
    const ny = dx / len;
    actual.push({
      x: curr.x + rollerRadius * nx,
      y: curr.y + rollerRadius * ny,
    });
  }

  return actual;
}

export function generateFlatFollowerProfile(theoreticalProfile: Array<{ x: number; y: number }>): Array<{ x: number; y: number }> {
  const n = theoreticalProfile.length;
  const actual: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < n; i++) {
    const prev = theoreticalProfile[(i - 1 + n) % n];
    const curr = theoreticalProfile[i];
    const next = theoreticalProfile[(i + 1) % n];

    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.0001) {
      actual.push({ x: curr.x, y: curr.y });
      continue;
    }

    const tx = dx / len;
    const ty = dy / len;
    const nx = -ty;
    const ny = tx;

    const offsetDist = -(curr.x * nx + curr.y * ny);
    const scale = Math.max(0, offsetDist);
    actual.push({
      x: curr.x + scale * nx,
      y: curr.y + scale * ny,
    });
  }

  return actual;
}
