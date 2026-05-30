export interface CrankParams {
  crankRadius: number;
  rodLength: number;
  rpm: number;
}

export function sliderDisplacement(theta: number, r: number, l: number): number {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  return r * cosT + Math.sqrt(Math.max(0, l * l - r * r * sinT * sinT));
}

export function sliderVelocity(theta: number, r: number, l: number, omega: number): number {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const sin2T = Math.sin(2 * theta);
  const denom = Math.sqrt(Math.max(0.001, l * l - r * r * sinT * sinT));
  return -r * omega * (sinT + (r * sin2T) / (2 * denom));
}

export function sliderAcceleration(theta: number, r: number, l: number, omega: number): number {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const cos2T = Math.cos(2 * theta);
  const sin4T = Math.sin(4 * theta);
  const sq = l * l - r * r * sinT * sinT;
  const denom = Math.pow(Math.max(0.001, sq), 1.5);
  return -r * omega * omega * (cosT + r * (l * l * cos2T + r * r * sin4T / 2) / denom);
}

export function getCrankPosition(theta: number, r: number, cx: number, cy: number): { x: number; y: number } {
  return {
    x: cx + r * Math.cos(theta),
    y: cy - r * Math.sin(theta),
  };
}

export function getSliderPosition(crankX: number, crankY: number, l: number, sliderY: number): { x: number; y: number } {
  const dy = crankY - sliderY;
  const dx = Math.sqrt(Math.max(0, l * l - dy * dy));
  return {
    x: crankX + dx,
    y: sliderY,
  };
}
