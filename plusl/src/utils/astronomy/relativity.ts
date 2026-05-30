import type { LensParams } from '../../types/astronomy';

const G = 6.67430e-11;
const c = 299792458;
const M_SUN = 1.989e30;
const PC = 3.08567758e16;

export function calculateEinsteinRadius(
  lensMass: number,
  sourceDistance: number,
  lensDistance: number
): number {
  const Ds = sourceDistance * PC;
  const Dl = lensDistance * PC;
  const Dls = Ds - Dl;
  
  const M = lensMass * M_SUN;
  
  const thetaE = Math.sqrt((4 * G * M * Dls) / (c * c * Dl * Ds));
  
  return thetaE * 206265;
}

export function calculateDeflectionAngle(
  impactParameter: number,
  lensMass: number
): number {
  const b = impactParameter * PC;
  const M = lensMass * M_SUN;
  
  const alpha = 4 * G * M / (c * c * b);
  
  return alpha;
}

export function traceLensedRay(
  sourceX: number,
  sourceY: number,
  lensMass: number,
  sourceDistance: number,
  lensDistance: number
): Array<{ x: number; y: number; intensity: number }> {
  const rayPath: Array<{ x: number; y: number; intensity: number }> = [];
  
  const Ds = sourceDistance;
  const Dl = lensDistance;
  const Dls = Ds - Dl;
  
  const thetaE = calculateEinsteinRadius(lensMass, sourceDistance, lensDistance);
  
  const x = sourceX;
  const y = sourceY;
  const r = Math.sqrt(x * x + y * y);
  
  if (r > 0) {
    const u = r / thetaE;
    
    const imagePositions = solveLensEquation(u, thetaE);
    
    for (const img of imagePositions) {
      const theta = img.theta;
      const magnification = img.magnification;
      
      const imgX = (theta / thetaE) * (x / r) * r;
      const imgY = (theta / thetaE) * (y / r) * r;
      
      const steps = 50;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const currentDist = Ds * (1 - t);
        
        let rayX: number, rayY: number;
        
        if (currentDist > Dl) {
          rayX = x * (1 - t);
          rayY = y * (1 - t);
        } else {
          const lensT = (Dl - currentDist) / Dl;
          rayX = imgX * lensT;
          rayY = imgY * lensT;
        }
        
        rayPath.push({
          x: rayX,
          y: rayY,
          intensity: magnification * (1 - t * 0.3)
        });
      }
    }
  }
  
  return rayPath;
}

function solveLensEquation(u: number, thetaE: number): Array<{ theta: number; magnification: number }> {
  const images: Array<{ theta: number; magnification: number }> = [];
  
  const theta1 = (u + Math.sqrt(u * u + 4)) / 2 * thetaE;
  const theta2 = (u - Math.sqrt(u * u + 4)) / 2 * thetaE;
  
  const mag1 = Math.abs(theta1 / u * (1 - Math.pow(thetaE / theta1, 4)) / (1 - Math.pow(thetaE / theta1, 2)));
  const mag2 = Math.abs(theta2 / u * (1 - Math.pow(thetaE / theta2, 4)) / (1 - Math.pow(thetaE / theta2, 2)));
  
  images.push({ theta: theta1, magnification: 1 / (1 / mag1 || 1) });
  if (u < 2) {
    images.push({ theta: theta2, magnification: 1 / (1 / mag2 || 1) });
  }
  
  return images;
}

export function calculateTimeDelay(
  lensMass: number,
  sourceDistance: number,
  lensDistance: number,
  impactParameter: number
): number {
  const Ds = sourceDistance * PC;
  const Dl = lensDistance * PC;
  const Dls = Ds - Dl;
  const b = impactParameter * PC;
  const M = lensMass * M_SUN;
  
  const geometricDelay = (1 + Dl / Ds) * b * b / (2 * c * Dl);
  const potentialDelay = 2 * G * M * Math.log(b / (4 * G * M / (c * c))) / (c * c * c) * (1 + Dl / Ds);
  
  return (geometricDelay + potentialDelay) / 86400;
}

export function getLensType(impactParameter: number, einsteinRadius: number): 'point' | 'ring' | 'arc' | 'multiple' {
  const ratio = Math.abs(impactParameter) / einsteinRadius;
  
  if (ratio < 0.05) {
    return 'ring';
  } else if (ratio < 0.5) {
    return 'arc';
  } else if (ratio < 2) {
    return 'multiple';
  } else {
    return 'point';
  }
}

export function simulateGravitationalLens(
  params: LensParams,
  gridSize: number = 100
): {
  grid: number[][];
  einsteinRadius: number;
  lensType: string;
} {
  const einsteinRadius = calculateEinsteinRadius(
    params.lensMass,
    params.sourceDistance,
    params.lensDistance
  );
  
  const lensType = getLensType(params.impactParameter, einsteinRadius);
  
  const grid: number[][] = new Array(gridSize);
  const halfSize = 3 * einsteinRadius;
  
  for (let i = 0; i < gridSize; i++) {
    grid[i] = new Array(gridSize);
    for (let j = 0; j < gridSize; j++) {
      const x = (j / gridSize - 0.5) * 2 * halfSize + params.impactParameter;
      const y = (i / gridSize - 0.5) * 2 * halfSize;
      const r = Math.sqrt(x * x + y * y);
      
      if (r > 0) {
        const u = r / einsteinRadius;
        const ySource = u - 1 / u;
        
        if (Math.abs(ySource) < 0.1) {
          const magnification = Math.abs(1 / (1 - 1 / (u * u * u * u)));
          grid[i][j] = Math.min(magnification / 5, 1);
        } else {
          grid[i][j] = 0.1;
        }
      } else {
        grid[i][j] = 1;
      }
    }
  }
  
  return { grid, einsteinRadius, lensType };
}

export function simulateGravitationalLensing(
  sourceX: number,
  sourceY: number,
  lensX: number,
  lensY: number,
  lensMass: number
): {
  images: Array<{ x: number; y: number; magnification: number }>;
  intensity: number;
} {
  const dx = sourceX - lensX;
  const dy = sourceY - lensY;
  const r = Math.sqrt(dx * dx + dy * dy);
  
  return {
    images: [],
    intensity: 0.5
  };
}

export function calculateSchwarzschildRadius(mass: number): number {
  const M = mass * M_SUN;
  return 2 * G * M / (c * c) / 1000;
}

export function calculateGravitationalRedshift(
  radius: number,
  mass: number
): number {
  const rs = 2 * G * mass * M_SUN / (c * c);
  const r = radius * 1000;
  
  return Math.sqrt(1 - rs / r) - 1;
}

export function getBlackHoleShadowSize(mass: number, distance: number): number {
  const rs = calculateSchwarzschildRadius(mass);
  const d = distance * PC;
  
  return 3 * Math.sqrt(3) * rs / d * 206265 * 1000;
}
