export interface BladeSection {
  radialPosition: number;
  chord: number;
  twist: number;
}

export interface SectionForce {
  radialPos: number;
  lift: number;
  drag: number;
  tangentialForce: number;
  normalForce: number;
  angleOfAttack: number;
  inflowAngle: number;
  axialInduction: number;
  tangentialInduction: number;
  cl: number;
  cd: number;
}

export interface BEMResult {
  powerCoefficient: number;
  thrustCoefficient: number;
  axialInduction: number[];
  tangentialInduction: number[];
  sectionForces: SectionForce[];
  totalPower: number;
  electricPower: number;
  mechanicalLoss: number;
  generatorLoss: number;
  totalThrust: number;
  totalTorque: number;
  tipSpeedRatio: number;
}

export interface BEMParams {
  windSpeed: number;
  rotorRadius: number;
  bladeCount: number;
  rotationalSpeed: number;
  airDensity: number;
  hubRadius: number;
  bladeSections: BladeSection[];
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function linearInterpolate(x: number, xs: number[], ys: number[]): number {
  if (xs.length === 0) return 0;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return ys[i] + t * (ys[i + 1] - ys[i]);
    }
  }
  return ys[ys.length - 1];
}

const ALPHA_POINTS = [-10, -5, 0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30];
const CL_POINTS = [-0.5, -0.2, 0.1, 0.35, 0.6, 0.85, 1.1, 1.3, 1.45, 1.5, 1.4, 1.2, 1.0, 0.7, 0.5];
const CD_POINTS = [0.06, 0.04, 0.02, 0.015, 0.012, 0.011, 0.012, 0.014, 0.018, 0.025, 0.04, 0.06, 0.08, 0.14, 0.2];

function getCl(alphaDeg: number): number {
  return linearInterpolate(alphaDeg, ALPHA_POINTS, CL_POINTS);
}

function getCd(alphaDeg: number): number {
  return linearInterpolate(alphaDeg, ALPHA_POINTS, CD_POINTS);
}

export function generateDefaultBladeSections(rotorRadius: number, hubRadius: number): BladeSection[] {
  const sections: BladeSection[] = [];
  const numSections = 15;
  for (let i = 0; i < numSections; i++) {
    const rNorm = (i + 0.5) / numSections;
    const radialPos = hubRadius + rNorm * (rotorRadius - hubRadius);
    const tNorm = rNorm;
    const chord = (1 - 0.6 * tNorm) * rotorRadius * 0.07;
    const twist = 14 * (1 - tNorm) + 2;
    sections.push({
      radialPosition: radialPos,
      chord,
      twist,
    });
  }
  return sections;
}

export function computeBEM(params: BEMParams): BEMResult {
  const {
    windSpeed: V,
    rotorRadius: R,
    bladeCount: B,
    rotationalSpeed: rpmR,
    airDensity: rho,
    hubRadius: rHub,
    bladeSections,
  } = params;

  const omega = (rpmR * 2 * Math.PI) / 60;
  const numSections = bladeSections.length;

  const axialInduction: number[] = new Array(numSections).fill(0);
  const tangentialInduction: number[] = new Array(numSections).fill(0);
  const sectionForces: SectionForce[] = [];

  const MAX_ITER = 100;
  const TOLERANCE = 1e-6;

  for (let i = 0; i < numSections; i++) {
    const section = bladeSections[i];
    const r = section.radialPosition;
    const c = section.chord;
    const beta = section.twist;

    let a = 0;
    let aPrime = 0;

    const sigma = (B * c) / (2 * Math.PI * r);

    for (let iter = 0; iter < MAX_ITER; iter++) {
      const phi = Math.atan2(V * (1 - a), omega * r * (1 + aPrime));
      const phiDeg = phi * RAD2DEG;

      const alphaDeg = phiDeg - beta;
      const cl = getCl(alphaDeg);
      const cd = getCd(alphaDeg);

      const cn = cl * Math.cos(phi) + cd * Math.sin(phi);
      const ct = cl * Math.sin(phi) - cd * Math.cos(phi);

      let aNew: number;
      let aPrimeNew: number;

      if (cn === 0) {
        aNew = 0;
      } else {
        aNew = 1 / (1 + (4 * Math.sin(phi) * Math.sin(phi)) / (sigma * cn));
      }

      if (aNew > 0.4) {
        const CT1 = 1.816;
        const fTip = 1 - (CT1 - 4 * aNew * (1 - aNew)) / (4 * aNew * (1 - aNew));
        aNew = 0.5 * (2 + CT1 * (1 - 2 * aNew) - Math.sqrt(Math.max(0, CT1 * (4 * aNew * (1 - aNew) - CT1 * (1 - 2 * aNew)))));
      }

      if (ct === 0) {
        aPrimeNew = 0;
      } else {
        aPrimeNew = 1 / (4 * Math.sin(phi) * Math.cos(phi) / (sigma * ct) - 1);
      }

      aPrimeNew = Math.max(0, aPrimeNew);
      aNew = Math.max(0, Math.min(aNew, 0.99));

      const tipLoss = (2 / Math.PI) * Math.acos(Math.exp(-(B / 2) * (R - r) / (r * Math.abs(Math.sin(phi))))) ;
      const hubLoss = (2 / Math.PI) * Math.acos(Math.exp(-(B / 2) * (r - rHub) / (r * Math.abs(Math.sin(phi)))));
      const fLoss = Math.max(0.001, tipLoss * hubLoss);

      aNew = aNew / fLoss;
      aNew = Math.min(aNew, 0.99);

      const diffA = Math.abs(aNew - a);
      const diffAPrime = Math.abs(aPrimeNew - aPrime);

      a = a * 0.5 + aNew * 0.5;
      aPrime = aPrime * 0.5 + aPrimeNew * 0.5;

      if (diffA < TOLERANCE && diffAPrime < TOLERANCE) {
        break;
      }
    }

    axialInduction[i] = a;
    tangentialInduction[i] = aPrime;

    const phi = Math.atan2(V * (1 - a), omega * r * (1 + aPrime));
    const phiDeg = phi * RAD2DEG;
    const alphaDeg = phiDeg - beta;
    const cl = getCl(alphaDeg);
    const cd = getCd(alphaDeg);

    const q = 0.5 * rho * Math.pow(V * (1 - a) / Math.sin(Math.max(phi, 0.01)), 2);

    const lift = q * c * cl;
    const drag = q * c * cd;
    const tangentialForce = q * c * (cl * Math.sin(phi) - cd * Math.cos(phi));
    const normalForce = q * c * (cl * Math.cos(phi) + cd * Math.sin(phi));

    sectionForces.push({
      radialPos: r,
      lift,
      drag,
      tangentialForce,
      normalForce,
      angleOfAttack: alphaDeg,
      inflowAngle: phiDeg,
      axialInduction: a,
      tangentialInduction: aPrime,
      cl,
      cd,
    });
  }

  let totalThrust = 0;
  let totalTorque = 0;

  for (let i = 0; i < numSections; i++) {
    const r = bladeSections[i].radialPosition;
    const dr = i < numSections - 1
      ? (bladeSections[i + 1].radialPosition - (i > 0 ? bladeSections[i - 1].radialPosition : 2 * rHub - r)) / 2
      : (bladeSections[i].radialPosition - (i > 0 ? bladeSections[i - 1].radialPosition : 2 * rHub - r)) / 2;

    totalThrust += B * sectionForces[i].normalForce * dr;
    totalTorque += B * sectionForces[i].tangentialForce * r * dr;
  }

  const windPower = 0.5 * rho * Math.PI * R * R * V * V * V;
  const powerCoefficient = windPower > 0 ? (omega * totalTorque) / windPower : 0;
  const thrustCoefficient = windPower > 0 ? totalThrust / (0.5 * rho * Math.PI * R * R * V * V) : 0;

  const totalPower = omega * totalTorque;
  const mechanicalLoss = totalPower * 0.04;
  const generatorEfficiency = 0.92;
  const generatorLoss = (totalPower - mechanicalLoss) * (1 - generatorEfficiency);
  const electricPower = (totalPower - mechanicalLoss) * generatorEfficiency;

  const tipSpeedRatio = (omega * R) / Math.max(V, 0.1);

  return {
    powerCoefficient: Math.max(0, powerCoefficient),
    thrustCoefficient: Math.max(0, thrustCoefficient),
    axialInduction,
    tangentialInduction,
    sectionForces,
    totalPower,
    electricPower: Math.max(0, electricPower),
    mechanicalLoss,
    generatorLoss,
    totalThrust,
    totalTorque,
    tipSpeedRatio,
  };
}

export function computeCpCurve(
  params: Omit<BEMParams, 'rotationalSpeed'>,
  tsrRange: number[] = Array.from({ length: 30 }, (_, i) => 1 + i * 0.5)
): { tsr: number; cp: number }[] {
  return tsrRange.map((tsr) => {
    const omega = (tsr * params.windSpeed) / params.rotorRadius;
    const rpm = (omega * 60) / (2 * Math.PI);
    const result = computeBEM({ ...params, rotationalSpeed: rpm });
    return { tsr, cp: result.powerCoefficient };
  });
}
