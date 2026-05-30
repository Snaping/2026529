import type { MechanismParams, MotionDataPoint, Point } from '../kinematics/types';
import { simulateFullCycle, calculateTransmissionAngle } from '../kinematics/fourBar';
import { radToDeg } from '../utils/math';

export function generateMotionData(
  params: MechanismParams,
  steps: number = 360
): MotionDataPoint[] {
  const cycle = simulateFullCycle(params, steps);
  
  return cycle.map((frame, index) => ({
    time: (index / steps) * (2 * Math.PI / params.omega2),
    theta2: frame.angles.theta2,
    theta3: frame.angles.theta3,
    theta4: frame.angles.theta4,
    omega3: frame.velocities.omega3,
    omega4: frame.velocities.omega4,
    alpha3: frame.accelerations.alpha3,
    alpha4: frame.accelerations.alpha4,
  }));
}

export interface DataStatistics {
  min: number;
  max: number;
  avg: number;
  std: number;
  rms: number;
}

export function calculateStatistics(data: number[]): DataStatistics {
  if (data.length === 0) {
    return { min: 0, max: 0, avg: 0, std: 0, rms: 0 };
  }
  
  const sum = data.reduce((a, b) => a + b, 0);
  const avg = sum / data.length;
  
  const squaredDiffs = data.map(d => (d - avg) ** 2);
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / data.length;
  const std = Math.sqrt(variance);
  
  const squaredSum = data.reduce((a, b) => a + b * b, 0);
  const rms = Math.sqrt(squaredSum / data.length);
  
  return {
    min: Math.min(...data),
    max: Math.max(...data),
    avg,
    std,
    rms,
  };
}

export function calculateAllStatistics(
  motionData: MotionDataPoint[]
): {
  theta3: DataStatistics;
  theta4: DataStatistics;
  omega3: DataStatistics;
  omega4: DataStatistics;
  alpha3: DataStatistics;
  alpha4: DataStatistics;
  transmissionAngle: DataStatistics;
} {
  const theta3Data = motionData.map(d => d.theta3);
  const theta4Data = motionData.map(d => d.theta4);
  const omega3Data = motionData.map(d => d.omega3);
  const omega4Data = motionData.map(d => d.omega4);
  const alpha3Data = motionData.map(d => d.alpha3);
  const alpha4Data = motionData.map(d => d.alpha4);
  const transmissionAngleData = motionData.map(d => 
    calculateTransmissionAngle({ theta2: d.theta2, theta3: d.theta3, theta4: d.theta4 })
  );
  
  return {
    theta3: calculateStatistics(theta3Data),
    theta4: calculateStatistics(theta4Data),
    omega3: calculateStatistics(omega3Data),
    omega4: calculateStatistics(omega4Data),
    alpha3: calculateStatistics(alpha3Data),
    alpha4: calculateStatistics(alpha4Data),
    transmissionAngle: calculateStatistics(transmissionAngleData),
  };
}

export function findDeadPositions(
  motionData: MotionDataPoint[]
): Array<{ time: number; theta2: number; type: string }> {
  const deadPositions: Array<{ time: number; theta2: number; type: string }> = [];
  
  for (let i = 0; i < motionData.length; i++) {
    const { omega4, theta2, time } = motionData[i];
    const prevOmega4 = i > 0 ? motionData[i - 1].omega4 : motionData[motionData.length - 1].omega4;
    const nextOmega4 = i < motionData.length - 1 ? motionData[i + 1].omega4 : motionData[0].omega4;
    
    if (Math.abs(omega4) < 0.01) {
      const isLocalExtremum = 
        (prevOmega4 > 0 && nextOmega4 < 0) ||
        (prevOmega4 < 0 && nextOmega4 > 0);
      
      if (isLocalExtremum) {
        const type = prevOmega4 > 0 ? '极限位置（正向）' : '极限位置（反向）';
        deadPositions.push({ time, theta2, type });
      }
    }
  }
  
  return deadPositions;
}

export function calculateQuickReturnRatio(
  motionData: MotionDataPoint[]
): { ratio: number; advanceAngle: number; returnAngle: number } | null {
  const deadPositions = findDeadPositions(motionData);
  
  if (deadPositions.length < 2) return null;
  
  const angles = deadPositions.map(d => d.theta2).sort((a, b) => a - b);
  const advanceAngle = angles[1] - angles[0];
  const returnAngle = 2 * Math.PI - advanceAngle;
  
  const ratio = advanceAngle / returnAngle;
  
  return {
    ratio,
    advanceAngle,
    returnAngle,
  };
}

export function downsampleDataForChart<T>(
  data: T[],
  maxPoints: number = 200
): T[] {
  if (data.length <= maxPoints) return data;
  
  const step = Math.ceil(data.length / maxPoints);
  return data.filter((_, index) => index % step === 0);
}

export function normalizeData(data: number[]): number[] {
  if (data.length === 0) return [];
  
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  
  if (range === 0) return data.map(() => 0.5);
  
  return data.map(d => (d - min) / range);
}

export function scaleData(data: number[], targetMin: number, targetMax: number): number[] {
  const normalized = normalizeData(data);
  const range = targetMax - targetMin;
  return normalized.map(d => targetMin + d * range);
}

export interface ChartDataset {
  label: string;
  data: number[];
  color: string;
  unit: string;
}

export function createAngleDatasets(
  motionData: MotionDataPoint[]
): ChartDataset[] {
  return [
    {
      label: '曲柄角度 θ₂',
      data: motionData.map(d => radToDeg(d.theta2)),
      color: '#06B6D4',
      unit: '°',
    },
    {
      label: '连杆角度 θ₃',
      data: motionData.map(d => radToDeg(d.theta3)),
      color: '#10B981',
      unit: '°',
    },
    {
      label: '摇杆角度 θ₄',
      data: motionData.map(d => radToDeg(d.theta4)),
      color: '#8B5CF6',
      unit: '°',
    },
  ];
}

export function createVelocityDatasets(
  motionData: MotionDataPoint[]
): ChartDataset[] {
  return [
    {
      label: '连杆角速度 ω₃',
      data: motionData.map(d => d.omega3),
      color: '#10B981',
      unit: 'rad/s',
    },
    {
      label: '摇杆角速度 ω₄',
      data: motionData.map(d => d.omega4),
      color: '#8B5CF6',
      unit: 'rad/s',
    },
  ];
}

export function createAccelerationDatasets(
  motionData: MotionDataPoint[]
): ChartDataset[] {
  return [
    {
      label: '连杆角加速度 α₃',
      data: motionData.map(d => d.alpha3),
      color: '#10B981',
      unit: 'rad/s²',
    },
    {
      label: '摇杆角加速度 α₄',
      data: motionData.map(d => d.alpha4),
      color: '#8B5CF6',
      unit: 'rad/s²',
    },
  ];
}

export function exportToCSV(
  motionData: MotionDataPoint[],
  trajectory: Point[]
): string {
  const headers = ['时间 (s)', '曲柄角度 (°)', '连杆角度 (°)', '摇杆角度 (°)', 
                   '连杆角速度 (rad/s)', '摇杆角速度 (rad/s)',
                   '连杆角加速度 (rad/s²)', '摇杆角加速度 (rad/s²)',
                   '轨迹点 X', '轨迹点 Y'];
  
  const rows = motionData.map((d, i) => [
    d.time.toFixed(4),
    radToDeg(d.theta2).toFixed(2),
    radToDeg(d.theta3).toFixed(2),
    radToDeg(d.theta4).toFixed(2),
    d.omega3.toFixed(4),
    d.omega4.toFixed(4),
    d.alpha3.toFixed(4),
    d.alpha4.toFixed(4),
    trajectory[i]?.x.toFixed(2) || '',
    trajectory[i]?.y.toFixed(2) || '',
  ]);
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
