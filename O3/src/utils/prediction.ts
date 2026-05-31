import { OzoneDataPoint, PredictionParams, PredictionResult, RiskLevel, THRESHOLD_DU } from '@/types/ozone';
import { calculateStats, assessRisk } from './statistics';

export function predictOzoneData(
  historicalData: OzoneDataPoint[],
  params: PredictionParams
): PredictionResult[] {
  const results: PredictionResult[] = [];
  const lastKnownData = historicalData[historicalData.length - 1];

  const pre1995AvgDecline = calculateAverageDecline(historicalData, 1979, 1995);
  const post1995AvgDecline = calculateAverageDecline(historicalData, 1995, 2010);
  const post2010AvgRecovery = calculateAverageRecovery(historicalData, 2010, 2023);

  for (let year = params.startYear; year <= params.endYear; year++) {
    const yearsFromLast = year - lastKnownData.year;
    const isPrediction = year > lastKnownData.year;

    let baseValue = lastKnownData.stats.avgConcentration;
    let trendFactor = 0;

    if (isPrediction) {
      const recoveryEffect = params.recoveryEffort * post2010AvgRecovery * 1.5;
      const emissionEffect = (params.cfcEmissionRate - 1) * pre1995AvgDecline * 0.5;
      const temperatureEffect = (params.temperatureFactor - 1) * 15;
      const circulationEffect = (params.circulationFactor - 1) * 10;

      trendFactor = (recoveryEffect + emissionEffect + temperatureEffect + circulationEffect) * yearsFromLast;
    }

    const predictedValue = Math.max(100, Math.min(400, baseValue + trendFactor));
    const grid = generatePredictedGrid(lastKnownData.grid, predictedValue, params, yearsFromLast);
    const stats = calculateStats(grid);

    const confidence = isPrediction ? Math.max(30, 95 - yearsFromLast * 2) : 95;
    const riskLevel = assessRisk(stats);

    results.push({
      year,
      predicted: {
        year,
        month: 9,
        grid,
        stats,
      },
      confidence: Math.round(confidence),
      riskLevel,
    });
  }

  return results;
}

function calculateAverageDecline(data: OzoneDataPoint[], startYear: number, endYear: number): number {
  const startData = data.find(d => d.year === startYear);
  const endData = data.find(d => d.year === endYear);
  if (!startData || !endData) return 0;
  return (endData.stats.avgConcentration - startData.stats.avgConcentration) / (endYear - startYear);
}

function calculateAverageRecovery(data: OzoneDataPoint[], startYear: number, endYear: number): number {
  const startData = data.find(d => d.year === startYear);
  const endData = data.find(d => d.year === endYear);
  if (!startData || !endData) return 0;
  return (endData.stats.avgConcentration - startData.stats.avgConcentration) / (endYear - startYear);
}

function generatePredictedGrid(
  baseGrid: OzoneDataPoint['grid'],
  targetAvg: number,
  params: PredictionParams,
  yearsOut: number
): OzoneDataPoint['grid'] {
  const currentAvg = baseGrid.flat().reduce((sum, cell) => sum + cell.value, 0) / baseGrid.flat().length;
  const scaleFactor = targetAvg / currentAvg;

  const uncertaintyFactor = 1 + (Math.random() - 0.5) * 0.1 * Math.min(yearsOut, 10);
  const cfcEffect = Math.max(0.5, 1 - (params.cfcEmissionRate - 1) * 0.2);

  return baseGrid.map(row =>
    row.map(cell => {
      let newValue = cell.value * scaleFactor * uncertaintyFactor * cfcEffect;

      if (cell.value < THRESHOLD_DU) {
        const recoveryBoost = params.recoveryEffort * yearsOut * 2;
        newValue += recoveryBoost;
      }

      newValue *= params.temperatureFactor;
      newValue *= 1 + (params.circulationFactor - 1) * 0.3;

      return {
        ...cell,
        value: Math.max(80, Math.min(500, newValue)),
      };
    })
  );
}

export function getDefaultPredictionParams(): PredictionParams {
  return {
    startYear: 2024,
    endYear: 2050,
    cfcEmissionRate: 0.3,
    temperatureFactor: 1.02,
    circulationFactor: 1.0,
    recoveryEffort: 0.8,
  };
}

export function getScenarioPresets(): Record<string, PredictionParams> {
  return {
    optimistic: {
      startYear: 2024,
      endYear: 2050,
      cfcEmissionRate: 0.1,
      temperatureFactor: 1.0,
      circulationFactor: 1.0,
      recoveryEffort: 1.0,
    },
    baseline: {
      startYear: 2024,
      endYear: 2050,
      cfcEmissionRate: 0.3,
      temperatureFactor: 1.02,
      circulationFactor: 1.0,
      recoveryEffort: 0.7,
    },
    pessimistic: {
      startYear: 2024,
      endYear: 2050,
      cfcEmissionRate: 0.8,
      temperatureFactor: 1.05,
      circulationFactor: 0.95,
      recoveryEffort: 0.3,
    },
  };
}

export function generateRetrospectiveAnalysis(
  historicalData: OzoneDataPoint[],
  params: PredictionParams,
  hindsightStart: number
): { actual: OzoneDataPoint; predicted: OzoneDataPoint; error: number }[] {
  const results: { actual: OzoneDataPoint; predicted: OzoneDataPoint; error: number }[] = [];
  const startIndex = historicalData.findIndex(d => d.year === hindsightStart);
  if (startIndex < 0) return results;

  const preHindsightData = historicalData.slice(0, startIndex);

  for (let i = startIndex; i < historicalData.length; i++) {
    const actual = historicalData[i];
    const yearsFromStart = actual.year - hindsightStart;

    const retroParams: PredictionParams = {
      ...params,
      startYear: actual.year,
      endYear: actual.year,
    };

    const predictedResults = predictOzoneData(preHindsightData, retroParams);
    if (predictedResults.length > 0) {
      const predicted = predictedResults[0].predicted;
      const error = Math.abs(actual.stats.holeArea - predicted.stats.holeArea) / actual.stats.holeArea * 100;

      results.push({
        actual,
        predicted,
        error: Math.round(error * 10) / 10,
      });
    }
  }

  return results;
}
