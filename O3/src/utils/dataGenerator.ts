import { OzoneDataPoint, OzoneGridCell, START_YEAR, END_YEAR, THRESHOLD_DU } from '@/types/ozone';
import { calculateStats } from './statistics';

const GRID_SIZE = 36;

function generateBaseGrid(): OzoneGridCell[][] {
  const grid: OzoneGridCell[][] = [];
  const centerLat = -90;
  const centerLon = 0;

  for (let i = 0; i < GRID_SIZE; i++) {
    const row: OzoneGridCell[] = [];
    for (let j = 0; j < GRID_SIZE; j++) {
      const angle = (i / GRID_SIZE) * Math.PI * 2;
      const radius = (j / GRID_SIZE) * 60;
      const lat = centerLat + radius * Math.cos(angle) * 0.5;
      const lon = centerLon + radius * Math.sin(angle);

      row.push({
        lat: Math.max(-90, Math.min(-30, lat)),
        lon: lon % 360,
        value: 300,
      });
    }
    grid.push(row);
  }
  return grid;
}

function applyYearlyVariation(grid: OzoneGridCell[][], year: number): OzoneGridCell[][] {
  const yearsSinceStart = year - START_YEAR;
  const totalYears = END_YEAR - START_YEAR;

  const peakYear = 2000;
  const yearsFromPeak = Math.abs(year - peakYear);
  const peakFactor = 1 - (yearsFromPeak / (totalYears * 0.6));
  const depletionStrength = Math.max(0.3, Math.min(1, 0.5 + peakFactor * 0.5));

  const post2010Recovery = year > 2010 ? (year - 2010) * 0.02 : 0;
  const adjustedStrength = depletionStrength - post2010Recovery;

  const centerX = GRID_SIZE / 2;
  const centerY = GRID_SIZE / 2;
  const maxRadius = GRID_SIZE / 2;

  return grid.map((row, i) =>
    row.map((cell, j) => {
      const dx = i - centerX;
      const dy = j - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const normalizedDist = distance / maxRadius;

      const seasonalVariation = Math.sin((yearsSinceStart % 1) * Math.PI * 2) * 0.1;
      const noise = (Math.random() - 0.5) * 0.1;

      let depletionFactor = 1;
      if (normalizedDist < 0.8) {
        const holeFactor = 1 - Math.pow(normalizedDist / 0.8, 2);
        depletionFactor = 1 - holeFactor * adjustedStrength * (0.7 + seasonalVariation + noise);
      }

      const edgeRecovery = Math.max(0, (normalizedDist - 0.6) / 0.4);
      depletionFactor = depletionFactor * (1 - edgeRecovery * 0.3) + edgeRecovery * 0.3;

      return {
        ...cell,
        value: Math.max(80, Math.min(500, cell.value * depletionFactor)),
      };
    })
  );
}

export function generateHistoricalData(): OzoneDataPoint[] {
  const data: OzoneDataPoint[] = [];
  const baseGrid = generateBaseGrid();

  for (let year = START_YEAR; year <= END_YEAR; year++) {
    const grid = applyYearlyVariation(JSON.parse(JSON.stringify(baseGrid)), year);
    const stats = calculateStats(grid);

    data.push({
      year,
      month: 9,
      grid,
      stats,
    });
  }

  return data;
}

export function generateSingleYearData(year: number): OzoneDataPoint {
  const baseGrid = generateBaseGrid();
  const grid = applyYearlyVariation(JSON.parse(JSON.stringify(baseGrid)), year);
  const stats = calculateStats(grid);

  return {
    year,
    month: 9,
    grid,
    stats,
  };
}

export function getConcentrationColor(value: number): string {
  if (value < 120) return '#7c2d12';
  if (value < 160) return '#dc2626';
  if (value < THRESHOLD_DU) return '#f97316';
  if (value < 260) return '#fbbf24';
  if (value < 300) return '#84cc16';
  if (value < 350) return '#22d3ee';
  if (value < 400) return '#3b82f6';
  return '#4f46e5';
}

export function getConcentrationOpacity(value: number): number {
  if (value < THRESHOLD_DU) return 0.9;
  if (value < 280) return 0.7;
  if (value < 350) return 0.5;
  return 0.3;
}
