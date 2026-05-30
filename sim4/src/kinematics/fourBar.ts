import type {
  Point,
  JointPositions,
  MechanismParams,
  AngularState,
  VelocityState,
  AccelerationState,
} from './types';
import { normalizeAngle, solveQuadratic } from '../utils/math';

export function calculateJointPositions(
  params: MechanismParams,
  theta2: number
): { positions: JointPositions; angles: AngularState; valid: boolean } {
  const { r1, r2, r3, r4, tracePointRatio } = params;

  const A: Point = { x: 0, y: 0 };
  const D: Point = { x: r1, y: 0 };

  const B: Point = {
    x: r2 * Math.cos(theta2),
    y: r2 * Math.sin(theta2),
  };

  const BD_x = D.x - B.x;
  const BD_y = D.y - B.y;
  const BD = Math.sqrt(BD_x * BD_x + BD_y * BD_y);

  if (BD === 0) {
    return {
      positions: { A, B, C: D, D },
      angles: { theta2, theta3: 0, theta4: 0 },
      valid: false,
    };
  }

  const cosAngle1 = (r3 * r3 + BD * BD - r4 * r4) / (2 * r3 * BD);
  const cosAngle2 = (r4 * r4 + BD * BD - r3 * r3) / (2 * r4 * BD);

  if (Math.abs(cosAngle1) > 1 || Math.abs(cosAngle2) > 1) {
    return {
      positions: { A, B, C: D, D },
      angles: { theta2, theta3: 0, theta4: 0 },
      valid: false,
    };
  }

  const angle1 = Math.acos(cosAngle1);
  const angle2 = Math.acos(cosAngle2);
  const angleBD = Math.atan2(BD_y, BD_x);

  const angleBC = angleBD - angle1;

  const C: Point = {
    x: B.x + r3 * Math.cos(angleBC),
    y: B.y + r3 * Math.sin(angleBC),
  };

  const theta3 = normalizeAngle(Math.atan2(C.y - B.y, C.x - B.x));
  const theta4 = normalizeAngle(Math.atan2(C.y - D.y, C.x - D.x));

  return {
    positions: { A, B, C, D },
    angles: { theta2, theta3, theta4 },
    valid: true,
  };
}

export function calculateVelocities(
  params: MechanismParams,
  angles: AngularState
): VelocityState {
  const { r1, r2, r3, r4, omega2 } = params;
  const { theta2, theta3, theta4 } = angles;

  const sin23 = Math.sin(theta2 - theta3);
  const sin34 = Math.sin(theta3 - theta4);
  const sin24 = Math.sin(theta2 - theta4);

  let omega3 = 0;
  let omega4 = 0;

  if (Math.abs(sin34) > 1e-10) {
    omega3 = (r2 * omega2 * sin24) / (r3 * sin34);
    omega4 = (r2 * omega2 * sin23) / (r4 * sin34);
  }

  return {
    omega2,
    omega3,
    omega4,
  };
}

export function calculateAccelerations(
  params: MechanismParams,
  angles: AngularState,
  velocities: VelocityState
): AccelerationState {
  const { r1, r2, r3, r4, omega2, alpha2 } = params;
  const { theta2, theta3, theta4 } = angles;
  const { omega3, omega4 } = velocities;

  const sin34 = Math.sin(theta3 - theta4);
  const cos34 = Math.cos(theta3 - theta4);

  let alpha3 = 0;
  let alpha4 = 0;

  if (Math.abs(sin34) > 1e-10) {
    const numAlpha3 =
      r2 * alpha2 * Math.sin(theta2 - theta4) +
      r2 * omega2 * omega2 * Math.cos(theta2 - theta4) +
      r3 * omega3 * omega3 * cos34 -
      r4 * omega4 * omega4;

    const numAlpha4 =
      r2 * alpha2 * Math.sin(theta2 - theta3) +
      r2 * omega2 * omega2 * Math.cos(theta2 - theta3) +
      r3 * omega3 * omega3 -
      r4 * omega4 * omega4 * cos34;

    alpha3 = numAlpha3 / (r3 * sin34);
    alpha4 = numAlpha4 / (r4 * sin34);
  }

  return {
    alpha2,
    alpha3,
    alpha4,
  };
}

export function calculateTracePoint(
  B: Point,
  C: Point,
  ratio: number
): Point {
  return {
    x: B.x + (C.x - B.x) * ratio,
    y: B.y + (C.y - B.y) * ratio,
  };
}

export function calculatePointVelocity(
  positions: JointPositions,
  velocities: VelocityState,
  point: Point,
  reference: Point,
  omega: number
): Point {
  const dx = point.x - reference.x;
  const dy = point.y - reference.y;
  
  return {
    x: -omega * dy,
    y: omega * dx,
  };
}

export function calculatePointAcceleration(
  positions: JointPositions,
  velocities: VelocityState,
  accelerations: AccelerationState,
  point: Point,
  reference: Point,
  omega: number,
  alpha: number
): Point {
  const dx = point.x - reference.x;
  const dy = point.y - reference.y;
  
  const normalAccel = -omega * omega * dx - alpha * dy;
  const tangentialAccel = omega * omega * dy - alpha * dx;
  
  return {
    x: normalAccel,
    y: tangentialAccel,
  };
}

export function calculateTransmissionAngle(
  angles: AngularState
): number {
  const { theta3, theta4 } = angles;
  return Math.abs(Math.PI - Math.abs(theta3 - theta4));
}

export function checkDeadPosition(
  theta2: number,
  theta3: number,
  theta4: number
): boolean {
  const sin34 = Math.sin(theta3 - theta4);
  return Math.abs(sin34) < 0.01;
}

export function simulateFullCycle(
  params: MechanismParams,
  steps: number = 360
): Array<{
  theta2: number;
  positions: JointPositions;
  angles: AngularState;
  velocities: VelocityState;
  accelerations: AccelerationState;
  tracePoint: Point;
  valid: boolean;
}> {
  const results = [];
  
  for (let i = 0; i <= steps; i++) {
    const theta2 = (i / steps) * 2 * Math.PI;
    const { positions, angles, valid } = calculateJointPositions(params, theta2);
    
    if (!valid) continue;
    
    const velocities = calculateVelocities(params, angles);
    const accelerations = calculateAccelerations(params, angles, velocities);
    const tracePoint = calculateTracePoint(positions.B, positions.C, params.tracePointRatio);
    
    results.push({
      theta2,
      positions,
      angles,
      velocities,
      accelerations,
      tracePoint,
      valid,
    });
  }
  
  return results;
}

export function findExtremePositions(
  params: MechanismParams
): { minTheta4: number; maxTheta4: number; rockerRange: number } | null {
  const cycle = simulateFullCycle(params, 720);
  
  if (cycle.length === 0) return null;
  
  let minTheta4 = Infinity;
  let maxTheta4 = -Infinity;
  
  cycle.forEach((frame) => {
    const theta4 = frame.angles.theta4;
    if (theta4 < minTheta4) minTheta4 = theta4;
    if (theta4 > maxTheta4) maxTheta4 = theta4;
  });
  
  return {
    minTheta4,
    maxTheta4,
    rockerRange: maxTheta4 - minTheta4,
  };
}
