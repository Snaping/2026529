export type EasingFunction = (t: number) => number;

export const easeLinear: EasingFunction = (t) => t;

export const easeInQuad: EasingFunction = (t) => t * t;

export const easeOutQuad: EasingFunction = (t) => t * (2 - t);

export const easeInOutQuad: EasingFunction = (t) =>
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

export const easeInCubic: EasingFunction = (t) => t * t * t;

export const easeOutCubic: EasingFunction = (t) => --t * t * t + 1;

export const easeInOutCubic: EasingFunction = (t) =>
  t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;

export const easeInOutExpo: EasingFunction = (t) => {
  if (t === 0 || t === 1) return t;
  if (t < 0.5) return Math.pow(2, 20 * t - 10) / 2;
  return (2 - Math.pow(2, -20 * t + 10)) / 2;
};

export const easeInOutSine: EasingFunction = (t) =>
  -(Math.cos(Math.PI * t) - 1) / 2;

export const lerp = (start: number, end: number, t: number): number => {
  return start + (end - start) * t;
};

export const lerpLog = (start: number, end: number, t: number): number => {
  const logStart = Math.log(start);
  const logEnd = Math.log(end);
  return Math.exp(logStart + (logEnd - logStart) * t);
};
