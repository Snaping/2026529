import type { Point, MechanismParams } from '../kinematics/types';
import { calculateJointPositions, calculateTracePoint, simulateFullCycle } from '../kinematics/fourBar';
import { distance, lerp } from '../utils/math';
import { MAX_TRACE_POINTS } from '../kinematics/types';

export function calculateTrajectoryPoint(
  params: MechanismParams,
  theta2: number
): { point: Point; valid: boolean } {
  const { positions, valid } = calculateJointPositions(params, theta2);
  
  if (!valid) {
    return { point: { x: 0, y: 0 }, valid: false };
  }
  
  const tracePoint = calculateTracePoint(positions.B, positions.C, params.tracePointRatio);
  
  return { point: tracePoint, valid: true };
}

export function generateFullTrajectory(
  params: MechanismParams,
  steps: number = 360
): Point[] {
  const cycle = simulateFullCycle(params, steps);
  return cycle.map(frame => frame.tracePoint);
}

export function downsampleTrajectory(
  points: Point[],
  maxPoints: number = MAX_TRACE_POINTS
): Point[] {
  if (points.length <= maxPoints) return points;
  
  const step = Math.ceil(points.length / maxPoints);
  return points.filter((_, index) => index % step === 0);
}

export function smoothTrajectory(
  points: Point[],
  windowSize: number = 3
): Point[] {
  if (points.length < windowSize) return points;
  
  const smoothed: Point[] = [];
  const halfWindow = Math.floor(windowSize / 2);
  
  for (let i = 0; i < points.length; i++) {
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    
    for (let j = -halfWindow; j <= halfWindow; j++) {
      const index = i + j;
      if (index >= 0 && index < points.length) {
        sumX += points[index].x;
        sumY += points[index].y;
        count++;
      }
    }
    
    smoothed.push({
      x: sumX / count,
      y: sumY / count,
    });
  }
  
  return smoothed;
}

export function calculateTrajectoryLength(points: Point[]): number {
  let length = 0;
  
  for (let i = 1; i < points.length; i++) {
    length += distance(points[i - 1], points[i]);
  }
  
  return length;
}

export function calculateTrajectoryBounds(points: Point[]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
} {
  if (points.length === 0) {
    return {
      minX: 0, maxX: 0, minY: 0, maxY: 0,
      centerX: 0, centerY: 0, width: 0, height: 0,
    };
  }
  
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  
  points.forEach(p => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  });
  
  return {
    minX, maxX, minY, maxY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function isPointOnTrajectory(
  point: Point,
  trajectory: Point[],
  tolerance: number = 5
): boolean {
  return trajectory.some(p => distance(point, p) <= tolerance);
}

export function findClosestPointOnTrajectory(
  point: Point,
  trajectory: Point[]
): { point: Point; index: number; distance: number } {
  let closestIndex = 0;
  let closestDistance = Infinity;
  let closestPoint: Point = trajectory[0] || { x: 0, y: 0 };
  
  trajectory.forEach((p, index) => {
    const d = distance(point, p);
    if (d < closestDistance) {
      closestDistance = d;
      closestPoint = p;
      closestIndex = index;
    }
  });
  
  return { point: closestPoint, index: closestIndex, distance: closestDistance };
}

export function interpolateTrajectory(
  points: Point[],
  numPoints: number
): Point[] {
  if (points.length < 2) return points;
  
  const totalLength = calculateTrajectoryLength(points);
  const stepLength = totalLength / (numPoints - 1);
  const result: Point[] = [points[0]];
  
  let currentSegment = 0;
  let currentSegmentLength = 0;
  let accumulatedLength = 0;
  
  for (let i = 1; i < numPoints; i++) {
    const targetLength = i * stepLength;
    
    while (currentSegment < points.length - 1) {
      const segmentStart = points[currentSegment];
      const segmentEnd = points[currentSegment + 1];
      const segmentLength = distance(segmentStart, segmentEnd);
      
      if (accumulatedLength + segmentLength >= targetLength) {
        const t = (targetLength - accumulatedLength) / segmentLength;
        result.push({
          x: lerp(segmentStart.x, segmentEnd.x, t),
          y: lerp(segmentStart.y, segmentEnd.y, t),
        });
        break;
      } else {
        accumulatedLength += segmentLength;
        currentSegment++;
      }
    }
  }
  
  if (result.length < numPoints) {
    result.push(points[points.length - 1]);
  }
  
  return result;
}

export function calculateTrajectoryCurvature(points: Point[]): number[] {
  const curvatures: number[] = [];
  
  for (let i = 0; i < points.length; i++) {
    if (i === 0 || i === points.length - 1) {
      curvatures.push(0);
      continue;
    }
    
    const p0 = points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    
    const dx1 = p1.x - p0.x;
    const dy1 = p1.y - p0.y;
    const dx2 = p2.x - p1.x;
    const dy2 = p2.y - p1.y;
    
    const cross = dx1 * dy2 - dy1 * dx2;
    const dot = dx1 * dx2 + dy1 * dy2;
    
    const d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
    const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
    
    if (d1 === 0 || d2 === 0) {
      curvatures.push(0);
      continue;
    }
    
    const cosTheta = dot / (d1 * d2);
    const sinTheta = cross / (d1 * d2);
    const theta = Math.atan2(sinTheta, cosTheta);
    
    const curvature = Math.abs(theta) / ((d1 + d2) / 2);
    curvatures.push(curvature);
  }
  
  return curvatures;
}
