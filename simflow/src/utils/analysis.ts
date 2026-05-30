import type { AnalysisData, Particle, SimulationParams } from '@/types/fluid';
import { vec3 } from './math';

export const computeAnalysisData = (
  particles: Particle[],
  params: SimulationParams
): AnalysisData => {
  let totalVelocity = 0;
  let maxVelocity = 0;
  let totalPressure = 0;
  let maxPressure = 0;
  let totalDensity = 0;
  let totalKineticEnergy = 0;
  let totalVorticity = 0;

  const count = particles.length;

  for (let i = 0; i < count; i++) {
    const p = particles[i];
    const speed = vec3.length(p.velocity);
    
    totalVelocity += speed;
    maxVelocity = Math.max(maxVelocity, speed);
    
    totalPressure += p.pressure;
    maxPressure = Math.max(maxPressure, p.pressure);
    
    totalDensity += p.density;
    totalKineticEnergy += 0.5 * p.density * speed * speed;
    
    const vorticityMagnitude = Math.abs(
      p.velocity.x + p.velocity.y + p.velocity.z
    ) / 3;
    totalVorticity += vorticityMagnitude;
  }

  const avgVelocity = totalVelocity / count;
  const avgPressure = totalPressure / count;
  const avgDensity = totalDensity / count;
  const avgVorticity = totalVorticity / count;

  const characteristicLength = Math.cbrt(
    params.boundarySize.x * params.boundarySize.y * params.boundarySize.z
  );
  const reynoldsNumber = (avgVelocity * characteristicLength * params.restDensity) / params.viscosity;

  return {
    avgVelocity: avgVelocity,
    maxVelocity: maxVelocity,
    avgPressure: avgPressure,
    maxPressure: maxPressure,
    avgDensity: avgDensity,
    vorticity: avgVorticity,
    reynoldsNumber: reynoldsNumber,
    kineticEnergy: totalKineticEnergy,
  };
};

export const formatNumber = (num: number, decimals = 2): string => {
  if (Math.abs(num) >= 1e6) {
    return (num / 1e6).toFixed(decimals) + 'M';
  } else if (Math.abs(num) >= 1e3) {
    return (num / 1e3).toFixed(decimals) + 'K';
  } else if (Math.abs(num) < 0.01 && num !== 0) {
    return num.toExponential(decimals);
  }
  return num.toFixed(decimals);
};

export const getFlowState = (reynoldsNumber: number): string => {
  if (reynoldsNumber < 2000) return '层流 (Laminar)';
  if (reynoldsNumber < 4000) return '过渡流 (Transitional)';
  return '湍流 (Turbulent)';
};

export const getFlowStateColor = (reynoldsNumber: number): string => {
  if (reynoldsNumber < 2000) return '#22c55e';
  if (reynoldsNumber < 4000) return '#eab308';
  return '#ef4444';
};
