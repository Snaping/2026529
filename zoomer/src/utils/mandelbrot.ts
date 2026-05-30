export interface Viewport {
  centerX: number;
  centerY: number;
  zoom: number;
  iterationCount: number;
}

export interface PixelData {
  x: number;
  y: number;
  iteration: number;
  smooth: number;
}

export const DEFAULT_VIEWPORT: Viewport = {
  centerX: -0.5,
  centerY: 0,
  zoom: 1,
  iterationCount: 100,
};

export const INTERESTING_POINTS: { x: number; y: number; name: string }[] = [
  { x: -0.743643887037151, y: 0.131825904205330, name: "海马谷" },
  { x: -0.748, y: 0.1, name: "大象山谷" },
  { x: -0.7453, y: 0.1127, name: "螺旋星系" },
  { x: -0.755, y: 0.08, name: "闪电峡" },
  { x: 0.001643721971153, y: -0.822467633298876, name: "西极光" },
  { x: -0.16, y: 1.0405, name: "北海珠" },
  { x: -1.25066, y: 0.02012, name: "西流沙" },
  { x: -0.7463, y: 0.1102, name: "迷你曼德博" },
];

export function calculateAdaptiveIterations(zoom: number, base: number = 100): number {
  const logZoom = Math.log(zoom + 1) / Math.log(10);
  return Math.floor(base * (1 + logZoom * 0.8));
}

export function mandelbrotIteration(
  cx: number,
  cy: number,
  maxIterations: number
): { iteration: number; smooth: number } {
  let x = 0;
  let y = 0;
  let iteration = 0;
  let x2 = 0;
  let y2 = 0;

  while (x2 + y2 <= 4 && iteration < maxIterations) {
    y = 2 * x * y + cy;
    x = x2 - y2 + cx;
    x2 = x * x;
    y2 = y * y;
    iteration++;
  }

  if (iteration === maxIterations) {
    return { iteration, smooth: maxIterations };
  }

  const logZn = Math.log(x2 + y2) / 2;
  const nu = Math.log(logZn / Math.log(2)) / Math.log(2);
  const smooth = iteration + 1 - nu;

  return { iteration, smooth };
}

export function screenToComplex(
  screenX: number,
  screenY: number,
  width: number,
  height: number,
  viewport: Viewport
): { x: number; y: number } {
  const aspectRatio = width / height;
  const scale = 3 / (viewport.zoom * Math.min(aspectRatio, 1));
  const viewWidth = scale * aspectRatio;
  const viewHeight = scale;

  const x = viewport.centerX + (screenX / width - 0.5) * viewWidth;
  const y = viewport.centerY + (screenY / height - 0.5) * viewHeight;

  return { x, y };
}

export function getViewBounds(
  width: number,
  height: number,
  viewport: Viewport
): { minX: number; maxX: number; minY: number; maxY: number } {
  const aspectRatio = width / height;
  const scale = 3 / (viewport.zoom * Math.min(aspectRatio, 1));
  const viewWidth = scale * aspectRatio;
  const viewHeight = scale;

  return {
    minX: viewport.centerX - viewWidth / 2,
    maxX: viewport.centerX + viewWidth / 2,
    minY: viewport.centerY - viewHeight / 2,
    maxY: viewport.centerY + viewHeight / 2,
  };
}

export function generateRandomTarget(): { x: number; y: number } {
  const point = INTERESTING_POINTS[Math.floor(Math.random() * INTERESTING_POINTS.length)];

  const offsetX = (Math.random() - 0.5) * 0.002;
  const offsetY = (Math.random() - 0.5) * 0.002;

  return {
    x: point.x + offsetX,
    y: point.y + offsetY,
  };
}

export function renderMandelbrotRow(
  y: number,
  width: number,
  height: number,
  viewport: Viewport,
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): Float32Array {
  const result = new Float32Array(width);
  const dx = (bounds.maxX - bounds.minX) / width;
  const cy = bounds.minY + y * ((bounds.maxY - bounds.minY) / height);

  for (let x = 0; x < width; x++) {
    const cx = bounds.minX + x * dx;
    const { smooth } = mandelbrotIteration(cx, cy, viewport.iterationCount);
    result[x] = smooth;
  }

  return result;
}

export function renderMandelbrotBlock(
  startY: number,
  endY: number,
  width: number,
  height: number,
  viewport: Viewport,
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): Float32Array {
  const blockHeight = endY - startY;
  const result = new Float32Array(width * blockHeight);
  const dx = (bounds.maxX - bounds.minX) / width;
  const dy = (bounds.maxY - bounds.minY) / height;

  for (let y = 0; y < blockHeight; y++) {
    const cy = bounds.minY + (startY + y) * dy;
    for (let x = 0; x < width; x++) {
      const cx = bounds.minX + x * dx;
      const { smooth } = mandelbrotIteration(cx, cy, viewport.iterationCount);
      result[y * width + x] = smooth;
    }
  }

  return result;
}
