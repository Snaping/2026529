import type { Point } from '../kinematics/types';

export const degToRad = (deg: number): number => (deg * Math.PI) / 180;

export const radToDeg = (rad: number): number => (rad * 180) / Math.PI;

export const normalizeAngle = (angle: number): number => {
  let normalized = angle % (2 * Math.PI);
  if (normalized < 0) normalized += 2 * Math.PI;
  return normalized;
};

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const distance = (p1: Point, p2: Point): number =>
  Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);

export const distanceSquared = (p1: Point, p2: Point): number =>
  (p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2;

export const addPoints = (p1: Point, p2: Point): Point => ({
  x: p1.x + p2.x,
  y: p1.y + p2.y,
});

export const subtractPoints = (p1: Point, p2: Point): Point => ({
  x: p1.x - p2.x,
  y: p1.y - p2.y,
});

export const multiplyPoint = (p: Point, scalar: number): Point => ({
  x: p.x * scalar,
  y: p.y * scalar,
});

export const dotProduct = (p1: Point, p2: Point): number =>
  p1.x * p2.x + p1.y * p2.y;

export const crossProduct = (p1: Point, p2: Point): number =>
  p1.x * p2.y - p1.y * p2.x;

export const pointToLineDistance = (point: Point, lineStart: Point, lineEnd: Point): number => {
  const line = subtractPoints(lineEnd, lineStart);
  const lineLengthSq = distanceSquared(lineStart, lineEnd);
  
  if (lineLengthSq === 0) return distance(point, lineStart);
  
  let t = dotProduct(subtractPoints(point, lineStart), line) / lineLengthSq;
  t = clamp(t, 0, 1);
  
  const projection = addPoints(
    lineStart,
    multiplyPoint(line, t)
  );
  
  return distance(point, projection);
};

export const lineSegmentIntersection = (
  p1: Point, p2: Point,
  p3: Point, p4: Point
): Point | null => {
  const denom = (p4.y - p3.y) * (p2.x - p1.x) - (p4.x - p3.x) * (p2.y - p1.y);
  
  if (Math.abs(denom) < 1e-10) return null;
  
  const ua = ((p4.x - p3.x) * (p1.y - p3.y) - (p4.y - p3.y) * (p1.x - p3.x)) / denom;
  const ub = ((p2.x - p1.x) * (p1.y - p3.y) - (p2.y - p1.y) * (p1.x - p3.x)) / denom;
  
  if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
    return {
      x: p1.x + ua * (p2.x - p1.x),
      y: p1.y + ua * (p2.y - p1.y),
    };
  }
  
  return null;
};

export const solveQuadratic = (a: number, b: number, c: number): [number, number] | null => {
  const discriminant = b * b - 4 * a * c;
  
  if (discriminant < 0) return null;
  
  const sqrtDisc = Math.sqrt(discriminant);
  const x1 = (-b + sqrtDisc) / (2 * a);
  const x2 = (-b - sqrtDisc) / (2 * a);
  
  return [x1, x2];
};

export const formatNumber = (num: number, decimals: number = 2): string =>
  num.toFixed(decimals);
