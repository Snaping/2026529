import { OzoneGridCell, OzoneStats, RiskLevel, THRESHOLD_DU } from '@/types/ozone';

export function calculateStats(grid: OzoneGridCell[][]): OzoneStats {
  const values: number[] = [];
  let belowThreshold = 0;

  for (const row of grid) {
    for (const cell of row) {
      values.push(cell.value);
      if (cell.value < THRESHOLD_DU) {
        belowThreshold++;
      }
    }
  }

  const totalCells = grid.length * grid[0].length;
  const avgConcentration = values.reduce((a, b) => a + b, 0) / values.length;
  const minConcentration = Math.min(...values);
  const maxConcentration = Math.max(...values);

  const southPoleArea = 70;
  const holeArea = (belowThreshold / totalCells) * southPoleArea;

  return {
    minConcentration: Math.round(minConcentration),
    maxConcentration: Math.round(maxConcentration),
    avgConcentration: Math.round(avgConcentration),
    holeArea: Math.round(holeArea * 10) / 10,
    belowThreshold,
  };
}

export function assessRisk(stats: OzoneStats): RiskLevel {
  if (stats.minConcentration < 100 || stats.holeArea > 24) return 'critical';
  if (stats.minConcentration < 130 || stats.holeArea > 20) return 'high';
  if (stats.minConcentration < 160 || stats.holeArea > 15) return 'medium';
  return 'low';
}

export function calculateTrend(data: number[]): { slope: number; trend: 'increasing' | 'decreasing' | 'stable' } {
  if (data.length < 2) return { slope: 0, trend: 'stable' };

  const n = data.length;
  const xMean = (n - 1) / 2;
  const yMean = data.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let denominator = 0;

  for (let i = 0; i < n; i++) {
    numerator += (i - xMean) * (data[i] - yMean);
    denominator += (i - xMean) ** 2;
  }

  const slope = numerator / denominator;

  if (Math.abs(slope) < 0.1) return { slope, trend: 'stable' };
  return { slope, trend: slope > 0 ? 'increasing' : 'decreasing' };
}

export function calculateYearlyChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case 'critical': return '#dc2626';
    case 'high': return '#f97316';
    case 'medium': return '#eab308';
    case 'low': return '#22c55e';
  }
}

export function getRiskLabel(level: RiskLevel): string {
  switch (level) {
    case 'critical': return '危急';
    case 'high': return '高风险';
    case 'medium': return '中风险';
    case 'low': return '低风险';
  }
}
