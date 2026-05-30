import type { Point, JointPositions, CollisionResult } from '../kinematics/types';
import { lineSegmentIntersection, pointToLineDistance, distance } from '../utils/math';
import { ROD_WIDTH } from '../kinematics/types';

const EPSILON = 1e-6;
const JOINT_RADIUS = 10;

function pointsEqual(p1: Point, p2: Point): boolean {
  return Math.abs(p1.x - p2.x) < EPSILON && Math.abs(p1.y - p2.y) < EPSILON;
}

function isNearEndpoint(point: Point, rod: Rod, threshold: number = JOINT_RADIUS): boolean {
  return distance(point, rod.start) < threshold || distance(point, rod.end) < threshold;
}

interface Rod {
  name: string;
  start: Point;
  end: Point;
}

function getRods(positions: JointPositions): Rod[] {
  return [
    { name: 'crank', start: positions.A, end: positions.B },
    { name: 'coupler', start: positions.B, end: positions.C },
    { name: 'rocker', start: positions.C, end: positions.D },
    { name: 'frame', start: positions.D, end: positions.A },
  ];
}

function expandRodToRectangle(
  rod: Rod,
  width: number
): { p1: Point; p2: Point; p3: Point; p4: Point } {
  const dx = rod.end.x - rod.start.x;
  const dy = rod.end.y - rod.start.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  
  if (length === 0) {
    return {
      p1: rod.start,
      p2: rod.end,
      p3: rod.end,
      p4: rod.start,
    };
  }
  
  const nx = -dy / length;
  const ny = dx / length;
  const halfWidth = width / 2;
  
  return {
    p1: { x: rod.start.x + nx * halfWidth, y: rod.start.y + ny * halfWidth },
    p2: { x: rod.end.x + nx * halfWidth, y: rod.end.y + ny * halfWidth },
    p3: { x: rod.end.x - nx * halfWidth, y: rod.end.y - ny * halfWidth },
    p4: { x: rod.start.x - nx * halfWidth, y: rod.start.y - ny * halfWidth },
  };
}

function isPointOnSegmentInterior(point: Point, segStart: Point, segEnd: Point, margin: number = JOINT_RADIUS): boolean {
  const segLength = distance(segStart, segEnd);
  if (segLength === 0) return false;
  
  const distToStart = distance(point, segStart);
  const distToEnd = distance(point, segEnd);
  
  if (distToStart < margin || distToEnd < margin) {
    return false;
  }
  
  const dot = (point.x - segStart.x) * (segEnd.x - segStart.x) + (point.y - segStart.y) * (segEnd.y - segStart.y);
  const t = dot / (segLength * segLength);
  
  return t > 0.05 && t < 0.95;
}

function checkRodCollision(
  rod1: Rod,
  rod2: Rod,
  rodWidth: number
): { hasCollision: boolean; intersectionPoint: Point | null; penetrationDepth: number } {
  if (rod1.name === rod2.name) {
    return { hasCollision: false, intersectionPoint: null, penetrationDepth: 0 };
  }
  
  const isAdjacent = 
    pointsEqual(rod1.end, rod2.start) ||
    pointsEqual(rod2.end, rod1.start) ||
    pointsEqual(rod1.start, rod2.start) ||
    pointsEqual(rod1.end, rod2.end);
  
  if (isAdjacent) {
    return { hasCollision: false, intersectionPoint: null, penetrationDepth: 0 };
  }
  
  const intersection = lineSegmentIntersection(rod1.start, rod1.end, rod2.start, rod2.end);
  
  if (intersection) {
    const onRod1Interior = isPointOnSegmentInterior(intersection, rod1.start, rod1.end);
    const onRod2Interior = isPointOnSegmentInterior(intersection, rod2.start, rod2.end);
    
    if (onRod1Interior && onRod2Interior) {
      return { hasCollision: true, intersectionPoint: intersection, penetrationDepth: rodWidth };
    }
    
    return { hasCollision: false, intersectionPoint: null, penetrationDepth: 0 };
  }
  
  const rect1 = expandRodToRectangle(rod1, rodWidth);
  const rect2 = expandRodToRectangle(rod2, rodWidth);
  
  const rect1Edges = [
    [rect1.p1, rect1.p2],
    [rect1.p2, rect1.p3],
    [rect1.p3, rect1.p4],
    [rect1.p4, rect1.p1],
  ];
  
  const rect2Edges = [
    [rect2.p1, rect2.p2],
    [rect2.p2, rect2.p3],
    [rect2.p3, rect2.p4],
    [rect2.p4, rect2.p1],
  ];
  
  for (const [e1s, e1e] of rect1Edges) {
    for (const [e2s, e2e] of rect2Edges) {
      const edgeIntersection = lineSegmentIntersection(e1s, e1e, e2s, e2e);
      if (edgeIntersection) {
        const onRod1Interior = isPointOnSegmentInterior(edgeIntersection, rod1.start, rod1.end, rodWidth);
        const onRod2Interior = isPointOnSegmentInterior(edgeIntersection, rod2.start, rod2.end, rodWidth);
        
        if (onRod1Interior && onRod2Interior) {
          const dist1 = pointToLineDistance(edgeIntersection, rod1.start, rod1.end);
          const dist2 = pointToLineDistance(edgeIntersection, rod2.start, rod2.end);
          const penetration = rodWidth - Math.min(dist1, dist2);
          
          return { hasCollision: true, intersectionPoint: edgeIntersection, penetrationDepth: Math.max(0, penetration) };
        }
      }
    }
  }
  
  return { hasCollision: false, intersectionPoint: null, penetrationDepth: 0 };
}

export function detectCollisions(
  positions: JointPositions,
  rodWidth: number = ROD_WIDTH
): CollisionResult[] {
  const rods = getRods(positions);
  const collisions: CollisionResult[] = [];
  
  for (let i = 0; i < rods.length; i++) {
    for (let j = i + 1; j < rods.length; j++) {
      const result = checkRodCollision(rods[i], rods[j], rodWidth);
      
      if (result.hasCollision) {
        collisions.push({
          hasCollision: true,
          rod1: rods[i].name,
          rod2: rods[j].name,
          intersectionPoint: result.intersectionPoint,
          penetrationDepth: result.penetrationDepth,
        });
      }
    }
  }
  
  return collisions;
}

export function detectCollisionsInCycle(
  cycleData: Array<{ positions: JointPositions }>,
  rodWidth: number = ROD_WIDTH
): Array<{ index: number; collisions: CollisionResult[] }> {
  const results: Array<{ index: number; collisions: CollisionResult[] }> = [];
  
  cycleData.forEach((frame, index) => {
    const collisions = detectCollisions(frame.positions, rodWidth);
    if (collisions.length > 0) {
      results.push({ index, collisions });
    }
  });
  
  return results;
}

export function getCollisionRodNames(collision: CollisionResult): { rod1: string; rod2: string } {
  const names: Record<string, string> = {
    crank: '曲柄',
    coupler: '连杆',
    rocker: '摇杆',
    frame: '机架',
  };
  
  return {
    rod1: names[collision.rod1] || collision.rod1,
    rod2: names[collision.rod2] || collision.rod2,
  };
}
