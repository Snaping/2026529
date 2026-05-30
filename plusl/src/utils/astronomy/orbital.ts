import type { OrbitalParams, PlanetPosition } from '../../types/astronomy';
import { linspace } from '../math/interpolation';

const G = 6.67430e-11;
const AU = 1.495978707e11;
const M_SUN = 1.989e30;
const M_EARTH = 5.972e24;

export function solveKeplerEquation(
  meanAnomaly: number,
  eccentricity: number,
  tolerance: number = 1e-10,
  maxIterations: number = 100
): number {
  let eccentricAnomaly = meanAnomaly;
  
  for (let i = 0; i < maxIterations; i++) {
    const f = eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly;
    const fPrime = 1 - eccentricity * Math.cos(eccentricAnomaly);
    
    if (Math.abs(f) < tolerance) {
      break;
    }
    
    eccentricAnomaly -= f / fPrime;
  }
  
  return eccentricAnomaly;
}

export function eccentricToTrueAnomaly(
  eccentricAnomaly: number,
  eccentricity: number
): number {
  return 2 * Math.atan2(
    Math.sqrt(1 + eccentricity) * Math.sin(eccentricAnomaly / 2),
    Math.sqrt(1 - eccentricity) * Math.cos(eccentricAnomaly / 2)
  );
}

export function trueToEccentricAnomaly(
  trueAnomaly: number,
  eccentricity: number
): number {
  return 2 * Math.atan2(
    Math.sqrt(1 - eccentricity) * Math.sin(trueAnomaly / 2),
    Math.sqrt(1 + eccentricity) * Math.cos(trueAnomaly / 2)
  );
}

export function getOrbitalPosition(
  params: OrbitalParams,
  time: number,
  centralMass: number = M_SUN
): PlanetPosition {
  const n = Math.sqrt(G * centralMass / Math.pow(params.semiMajorAxis * AU, 3));
  const meanAnomaly = n * time + params.trueAnomaly;
  
  const eccentricAnomaly = solveKeplerEquation(meanAnomaly, params.eccentricity);
  const trueAnomaly = eccentricToTrueAnomaly(eccentricAnomaly, params.eccentricity);
  
  const r = params.semiMajorAxis * (1 - params.eccentricity * Math.cos(eccentricAnomaly));
  
  const xOrbit = r * Math.cos(trueAnomaly);
  const yOrbit = r * Math.sin(trueAnomaly);
  
  const cosInc = Math.cos(params.inclination);
  const sinInc = Math.sin(params.inclination);
  
  const x = xOrbit;
  const y = yOrbit * cosInc;
  const z = yOrbit * sinInc;
  
  const vFactor = Math.sqrt(G * centralMass / (params.semiMajorAxis * AU * (1 - params.eccentricity * params.eccentricity)));
  const vx = -vFactor * Math.sin(trueAnomaly);
  const vy = vFactor * (params.eccentricity + Math.cos(trueAnomaly)) * cosInc / AU;
  const vz = vFactor * (params.eccentricity + Math.cos(trueAnomaly)) * sinInc / AU;
  
  return {
    x: x / AU,
    y: y / AU,
    z: z / AU,
    vx,
    vy: vy * AU,
    vz: vz * AU
  };
}

export function getOrbitPath(
  params: OrbitalParams,
  numPoints: number = 200
): Array<{ x: number; y: number; z: number }> {
  const trueAnomalies = linspace(0, 2 * Math.PI, numPoints);
  const path: Array<{ x: number; y: number; z: number }> = [];
  
  for (const trueAnomaly of trueAnomalies) {
    const eccentricAnomaly = trueToEccentricAnomaly(trueAnomaly, params.eccentricity);
    const r = params.semiMajorAxis * (1 - params.eccentricity * Math.cos(eccentricAnomaly));
    
    const cosInc = Math.cos(params.inclination);
    const sinInc = Math.sin(params.inclination);
    
    path.push({
      x: r * Math.cos(trueAnomaly),
      y: r * Math.sin(trueAnomaly) * cosInc,
      z: r * Math.sin(trueAnomaly) * sinInc
    });
  }
  
  return path;
}

export function calculateOrbitalPeriod(semiMajorAxis: number, centralMass: number = M_SUN): number {
  return 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis * AU, 3) / (G * centralMass));
}

export function calculateOrbitalPosition(
  semiMajorAxis: number,
  eccentricity: number,
  eccentricAnomaly: number,
  centerX: number,
  centerY: number
): { x: number; y: number } {
  const a = semiMajorAxis;
  const b = a * Math.sqrt(1 - eccentricity * eccentricity);
  const c = a * eccentricity;
  
  const x = a * Math.cos(eccentricAnomaly) - c + centerX;
  const y = b * Math.sin(eccentricAnomaly) + centerY;
  
  return { x, y };
}

export function calculateEscapeVelocity(distance: number, centralMass: number = M_SUN): number {
  return Math.sqrt(2 * G * centralMass / (distance * AU));
}

export function calculateOrbitalVelocity(distance: number, semiMajorAxis: number, centralMass: number = M_SUN): number {
  return Math.sqrt(G * centralMass * (2 / (distance * AU) - 1 / (semiMajorAxis * AU)));
}

export function getPlanetData(planetName: string): OrbitalParams & { name: string; radius: number; color: string } {
  const planets: Record<string, OrbitalParams & { name: string; radius: number; color: string }> = {
    mercury: {
      name: '水星',
      semiMajorAxis: 0.387,
      eccentricity: 0.2056,
      inclination: 0.122,
      period: 87.97,
      trueAnomaly: 0,
      radius: 0.38,
      color: '#b5b5b5'
    },
    venus: {
      name: '金星',
      semiMajorAxis: 0.723,
      eccentricity: 0.0067,
      inclination: 0.059,
      period: 224.7,
      trueAnomaly: Math.PI / 3,
      radius: 0.95,
      color: '#e6c87a'
    },
    earth: {
      name: '地球',
      semiMajorAxis: 1.0,
      eccentricity: 0.0167,
      inclination: 0,
      period: 365.25,
      trueAnomaly: Math.PI / 2,
      radius: 1.0,
      color: '#4a9eff'
    },
    mars: {
      name: '火星',
      semiMajorAxis: 1.524,
      eccentricity: 0.0934,
      inclination: 0.032,
      period: 686.97,
      trueAnomaly: Math.PI,
      radius: 0.53,
      color: '#e27b58'
    },
    jupiter: {
      name: '木星',
      semiMajorAxis: 5.203,
      eccentricity: 0.0489,
      inclination: 0.023,
      period: 4332.59,
      trueAnomaly: Math.PI * 1.5,
      radius: 2.5,
      color: '#d8ca9d'
    },
    saturn: {
      name: '土星',
      semiMajorAxis: 9.537,
      eccentricity: 0.0565,
      inclination: 0.044,
      period: 10759.22,
      trueAnomaly: Math.PI * 0.7,
      radius: 2.1,
      color: '#f4d59e'
    }
  };
  
  return planets[planetName.toLowerCase()] || planets.earth;
}

export function getEclipseGeometry(
  sunEarthDistance: number,
  moonEarthDistance: number,
  sunRadius: number,
  moonRadius: number
): {
  umbraLength: number;
  penumbraAngle: number;
  eclipseType: 'total' | 'annular' | 'partial' | 'none';
} {
  const theta = Math.atan2(sunRadius - moonRadius, sunEarthDistance - moonEarthDistance);
  const umbraLength = moonRadius / Math.tan(theta);
  
  const penumbraAngle = Math.atan2(sunRadius + moonRadius, sunEarthDistance - moonEarthDistance);
  
  const apparentSunSize = 2 * Math.atan2(sunRadius, sunEarthDistance);
  const apparentMoonSize = 2 * Math.atan2(moonRadius, moonEarthDistance);
  
  let eclipseType: 'total' | 'annular' | 'partial' | 'none';
  
  if (apparentMoonSize > apparentSunSize * 1.01) {
    eclipseType = 'total';
  } else if (apparentMoonSize < apparentSunSize * 0.99) {
    eclipseType = 'annular';
  } else if (Math.abs(apparentMoonSize - apparentSunSize) <= apparentSunSize * 0.01) {
    eclipseType = 'partial';
  } else {
    eclipseType = 'none';
  }
  
  return {
    umbraLength,
    penumbraAngle,
    eclipseType
  };
}

export function getSarosCycle(): {
  length: number;
  eclipsesPerCycle: number;
  description: string;
} {
  return {
    length: 6585.321347,
    eclipsesPerCycle: 43,
    description: '沙罗周期是日食和月食的周期，约为18年11天8小时。经过一个沙罗周期后，太阳、地球和月球的相对位置会回到几乎相同的状态。'
  };
}
