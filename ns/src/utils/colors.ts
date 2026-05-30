export const COLORS = {
  background: '#0a1628',
  backgroundAlt: '#0f1f38',
  northPole: '#3b82f6',
  northPoleGlow: 'rgba(59, 130, 246, 0.6)',
  southPole: '#f97316',
  southPoleGlow: 'rgba(249, 115, 22, 0.6)',
  fieldLine: '#06b6d4',
  fieldLineGlow: 'rgba(6, 182, 212, 0.8)',
  particle: '#e2e8f0',
  particleGlow: 'rgba(226, 232, 240, 0.5)',
  accent: '#8b5cf6',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  glass: 'rgba(15, 31, 56, 0.7)',
  glassBorder: 'rgba(148, 163, 184, 0.2)'
} as const;

export function heatmapColor(value: number, maxValue: number): string {
  const normalized = Math.min(value / maxValue, 1);
  const t = Math.pow(normalized, 0.35);
  
  const r = Math.floor(10 + t * 240);
  const g = Math.floor(20 + (1 - Math.abs(t - 0.5) * 2) * 180);
  const b = Math.floor(80 + (1 - t) * 170);
  
  return `rgb(${r}, ${g}, ${b})`;
}

export function rgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function lerpColor(color1: string, color2: string, t: number): string {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);
  
  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);
  
  const r = Math.floor(r1 + (r2 - r1) * t);
  const g = Math.floor(g1 + (g2 - g1) * t);
  const b = Math.floor(b1 + (b2 - b1) * t);
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function getFieldLineColor(startPole: 'N' | 'S', progress: number): string {
  const northColor = COLORS.northPole;
  const southColor = COLORS.southPole;
  const midColor = COLORS.fieldLine;
  
  if (progress < 0.5) {
    const t = progress * 2;
    return lerpColor(startPole === 'N' ? northColor : southColor, midColor, t);
  } else {
    const t = (progress - 0.5) * 2;
    return lerpColor(midColor, startPole === 'N' ? southColor : northColor, t);
  }
}
