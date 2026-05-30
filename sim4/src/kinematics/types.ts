export interface Point {
  x: number;
  y: number;
}

export interface JointPositions {
  A: Point;
  B: Point;
  C: Point;
  D: Point;
}

export interface MechanismParams {
  r1: number;
  r2: number;
  r3: number;
  r4: number;
  omega2: number;
  alpha2: number;
  tracePointRatio: number;
}

export interface AngularState {
  theta2: number;
  theta3: number;
  theta4: number;
}

export interface VelocityState {
  omega2: number;
  omega3: number;
  omega4: number;
}

export interface AccelerationState {
  alpha2: number;
  alpha3: number;
  alpha4: number;
}

export interface MechanismState {
  positions: JointPositions;
  angles: AngularState;
  velocities: VelocityState;
  accelerations: AccelerationState;
  tracePoint: Point;
  tracePoints: Point[];
  isPlaying: boolean;
  isValid: boolean;
}

export interface DisplayOptions {
  showGrid: boolean;
  showTrace: boolean;
  showVelocity: boolean;
  showAcceleration: boolean;
  showCollision: boolean;
  showLabels: boolean;
  showAngleMarkers: boolean;
}

export interface CollisionResult {
  hasCollision: boolean;
  rod1: string;
  rod2: string;
  intersectionPoint: Point | null;
  penetrationDepth: number;
}

export type MechanismType = 'crank-rocker' | 'double-crank' | 'double-rocker' | 'invalid';

export interface GrashofResult {
  isGrashof: boolean;
  mechanismType: MechanismType;
  shortest: number;
  longest: number;
  sumShortestLongest: number;
  sumOtherTwo: number;
  shortestIndex: number;
}

export interface MotionDataPoint {
  time: number;
  theta2: number;
  theta3: number;
  theta4: number;
  omega3: number;
  omega4: number;
  alpha3: number;
  alpha4: number;
}

export const PRESETS: Record<string, MechanismParams> = {
  'crank-rocker': {
    r1: 200,
    r2: 60,
    r3: 180,
    r4: 160,
    omega2: 2,
    alpha2: 0,
    tracePointRatio: 0.5,
  },
  'double-crank': {
    r1: 80,
    r2: 150,
    r3: 180,
    r4: 160,
    omega2: 2,
    alpha2: 0,
    tracePointRatio: 0.5,
  },
  'double-rocker': {
    r1: 200,
    r2: 150,
    r3: 160,
    r4: 180,
    omega2: 2,
    alpha2: 0,
    tracePointRatio: 0.5,
  },
};

export const ROD_COLORS = {
  frame: '#64748B',
  crank: '#06B6D4',
  coupler: '#10B981',
  rocker: '#8B5CF6',
  trace: '#F97316',
  joint: '#FFFFFF',
  collision: '#EF4444',
};

export const ROD_WIDTH = 8;
export const JOINT_RADIUS = 10;
export const MAX_TRACE_POINTS = 2000;
