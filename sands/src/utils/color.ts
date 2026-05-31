import { CellState } from '../engine/types';
import { CELL_COLORS } from '../engine/constants';

export function interpolateColor(color1: string, color2: string, factor: number): string {
  const hex = (x: string) => parseInt(x, 16);
  
  const r1 = hex(color1.slice(1, 3));
  const g1 = hex(color1.slice(3, 5));
  const b1 = hex(color1.slice(5, 7));
  
  const r2 = hex(color2.slice(1, 3));
  const g2 = hex(color2.slice(3, 5));
  const b2 = hex(color2.slice(5, 7));
  
  const r = Math.round(r1 + (r2 - r1) * factor);
  const g = Math.round(g1 + (g2 - g1) * factor);
  const b = Math.round(b1 + (b2 - b1) * factor);
  
  return `rgb(${r}, ${g}, ${b})`;
}

export function getCellColor(state: CellState, vegetation: number, erosion: number): string {
  const baseColor = CELL_COLORS[state];
  
  if (state === CellState.WATER || state === CellState.CITY) {
    return baseColor;
  }
  
  const greenFactor = vegetation / 100;
  const erosionFactor = erosion / 100;
  
  if (state === CellState.DESERT || state === CellState.SEMI_DESERT) {
    const greenTint = greenFactor * 0.3;
    const brownTint = erosionFactor * 0.2;
    return interpolateColor(
      interpolateColor(baseColor, '#81C784', greenTint),
      '#8B4513',
      brownTint
    );
  }
  
  if (state === CellState.GRASSLAND || state === CellState.FOREST) {
    const healthFactor = greenFactor * 0.8 + (1 - erosionFactor) * 0.2;
    return interpolateColor('#8B4513', baseColor, healthFactor);
  }
  
  return baseColor;
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
