import type { Vector3 } from '@/types/fluid';

export const vec3 = {
  create: (x = 0, y = 0, z = 0): Vector3 => ({ x, y, z }),

  add: (a: Vector3, b: Vector3): Vector3 => ({
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z,
  }),

  sub: (a: Vector3, b: Vector3): Vector3 => ({
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  }),

  mul: (v: Vector3, s: number): Vector3 => ({
    x: v.x * s,
    y: v.y * s,
    z: v.z * s,
  }),

  div: (v: Vector3, s: number): Vector3 => ({
    x: v.x / s,
    y: v.y / s,
    z: v.z / s,
  }),

  dot: (a: Vector3, b: Vector3): number => a.x * b.x + a.y * b.y + a.z * b.z,

  cross: (a: Vector3, b: Vector3): Vector3 => ({
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }),

  length: (v: Vector3): number => Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z),

  lengthSq: (v: Vector3): number => v.x * v.x + v.y * v.y + v.z * v.z,

  normalize: (v: Vector3): Vector3 => {
    const len = vec3.length(v);
    return len > 0 ? vec3.div(v, len) : vec3.create();
  },

  distance: (a: Vector3, b: Vector3): number => vec3.length(vec3.sub(a, b)),

  distanceSq: (a: Vector3, b: Vector3): number => vec3.lengthSq(vec3.sub(a, b)),

  lerp: (a: Vector3, b: Vector3, t: number): Vector3 => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  }),

  clamp: (v: Vector3, min: number, max: number): Vector3 => ({
    x: Math.max(min, Math.min(max, v.x)),
    y: Math.max(min, Math.min(max, v.y)),
    z: Math.max(min, Math.min(max, v.z)),
  }),

  zero: (): Vector3 => ({ x: 0, y: 0, z: 0 }),

  copy: (v: Vector3): Vector3 => ({ x: v.x, y: v.y, z: v.z }),

  equals: (a: Vector3, b: Vector3, eps = 1e-6): boolean =>
    Math.abs(a.x - b.x) < eps && Math.abs(a.y - b.y) < eps && Math.abs(a.z - b.z) < eps,
};

export const kernel = {
  poly6: (r: number, h: number): number => {
    if (r > h) return 0;
    const factor = 315 / (64 * Math.PI * Math.pow(h, 9));
    const diff = h * h - r * r;
    return factor * diff * diff * diff;
  },

  poly6Gradient: (r: number, h: number): number => {
    if (r > h) return 0;
    const factor = -945 / (32 * Math.PI * Math.pow(h, 9));
    const diff = h * h - r * r;
    return factor * diff * diff * r;
  },

  spikyGradient: (r: number, h: number): number => {
    if (r > h) return 0;
    const factor = -45 / (Math.PI * Math.pow(h, 6));
    const diff = h - r;
    return factor * diff * diff;
  },

  viscosityLaplacian: (r: number, h: number): number => {
    if (r > h) return 0;
    const factor = 45 / (Math.PI * Math.pow(h, 6));
    return factor * (h - r);
  },
};

export const random = {
  range: (min: number, max: number): number => Math.random() * (max - min) + min,
  vec3: (min: number, max: number): Vector3 => ({
    x: random.range(min, max),
    y: random.range(min, max),
    z: random.range(min, max),
  }),
};

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothStep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const getHeatMapColor = (t: number, alpha = 1): [number, number, number, number] => {
  const clampedT = clamp(t, 0, 1);
  let r: number, g: number, b: number;

  if (clampedT < 0.25) {
    r = 0;
    g = 4 * clampedT;
    b = 1;
  } else if (clampedT < 0.5) {
    r = 0;
    g = 1;
    b = 1 - 4 * (clampedT - 0.25);
  } else if (clampedT < 0.75) {
    r = 4 * (clampedT - 0.5);
    g = 1;
    b = 0;
  } else {
    r = 1;
    g = 1 - 4 * (clampedT - 0.75);
    b = 0;
  }

  return [r, g, b, alpha];
};
