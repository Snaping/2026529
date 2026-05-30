interface Point {
  x: number;
  y: number;
}

const parsePath = (path: string): Point[] => {
  const points: Point[] = [];
  const regex = /([ML])\s*([\d.]+)[, ]\s*([\d.]+)/gi;
  let match;

  while ((match = regex.exec(path)) !== null) {
    points.push({
      x: parseFloat(match[2]),
      y: parseFloat(match[3])
    });
  }

  return points;
};

const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

const interpolatePoints = (pointsA: Point[], pointsB: Point[], t: number): Point[] => {
  const maxLen = Math.max(pointsA.length, pointsB.length);
  const result: Point[] = [];

  for (let i = 0; i < maxLen; i++) {
    const a = pointsA[i % pointsA.length];
    const b = pointsB[i % pointsB.length];
    result.push({
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t)
    });
  }

  return result;
};

const pointsToPath = (points: Point[]): string => {
  if (points.length === 0) return '';
  
  let path = `M ${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  
  for (let i = 1; i < points.length; i++) {
    path += ` L ${points[i].x.toFixed(2)},${points[i].y.toFixed(2)}`;
  }
  
  path += ' Z';
  return path;
};

export const interpolatePath = (pathA: string, pathB: string, t: number): string => {
  const pointsA = parsePath(pathA);
  const pointsB = parsePath(pathB);
  
  if (pointsA.length === 0 || pointsB.length === 0) {
    return pathA;
  }

  const interpolated = interpolatePoints(pointsA, pointsB, t);
  return pointsToPath(interpolated);
};

export const easeInOutCubic = (t: number): number => {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export const generateTrilobitePath = (params: {
  bodyLength: number;
  bodyWidth: number;
  spineLength: number;
  eyeSize: number;
  pygidiumSize: number;
}): string => {
  const { bodyLength, bodyWidth, spineLength, pygidiumSize } = params;
  const scale = bodyLength / 100;
  const widthScale = bodyWidth / 40;
  
  const top = 5 + spineLength * 0.3;
  const bottom = 95 - pygidiumSize * 0.5;
  
  const left1 = 50 - 20 * widthScale;
  const right1 = 50 + 20 * widthScale;
  const left2 = 50 - 25 * widthScale;
  const right2 = 50 + 25 * widthScale;
  const left3 = 50 - 15 * widthScale;
  const right3 = 50 + 15 * widthScale;

  return `M ${50},${top} L ${right1},${top + 15 * scale} L ${right2},${top + 40 * scale} L ${right2},${bottom - 10 * scale} L ${right3},${bottom} L ${50},${bottom + pygidiumSize * 0.3} L ${left3},${bottom} L ${left2},${bottom - 10 * scale} L ${left2},${top + 40 * scale} L ${left1},${top + 15 * scale} Z`;
};
