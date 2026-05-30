import { STRESS_COLORS } from './constants';

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      })
      .join('')
  );
}

export function interpolateColor(color1: string, color2: string, t: number): string {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  return rgbToHex(c1.r + (c2.r - c1.r) * t, c1.g + (c2.g - c1.g) * t, c1.b + (c2.b - c1.b) * t);
}

export function getStressColor(stress: number, minStress: number, maxStress: number): string {
  if (maxStress === minStress) {
    return STRESS_COLORS[Math.floor(STRESS_COLORS.length / 2)];
  }
  const normalized = (stress - minStress) / (maxStress - minStress);
  const scaled = normalized * (STRESS_COLORS.length - 1);
  const index = Math.floor(scaled);
  const t = scaled - index;
  if (index >= STRESS_COLORS.length - 1) {
    return STRESS_COLORS[STRESS_COLORS.length - 1];
  }
  if (index < 0) {
    return STRESS_COLORS[0];
  }
  return interpolateColor(STRESS_COLORS[index], STRESS_COLORS[index + 1], t);
}

export function formatNumber(num: number, decimals: number = 2): string {
  if (Math.abs(num) >= 1e9) {
    return (num / 1e9).toFixed(decimals) + ' G';
  }
  if (Math.abs(num) >= 1e6) {
    return (num / 1e6).toFixed(decimals) + ' M';
  }
  if (Math.abs(num) >= 1e3) {
    return (num / 1e3).toFixed(decimals) + ' k';
  }
  if (Math.abs(num) < 1e-3 && num !== 0) {
    return (num * 1e6).toFixed(decimals) + ' μ';
  }
  return num.toFixed(decimals);
}

export function formatStress(stress: number): string {
  return formatNumber(stress, 2) + 'Pa';
}

export function formatLength(length: number): string {
  if (Math.abs(length) >= 1) {
    return length.toFixed(2) + ' m';
  }
  if (Math.abs(length) >= 1e-3) {
    return (length * 1e3).toFixed(2) + ' mm';
  }
  return (length * 1e6).toFixed(2) + ' μm';
}
