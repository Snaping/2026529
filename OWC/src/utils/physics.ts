import type { Phase } from '@/store/useSimulationStore'

export function calculateWaveHeight(x: number, t: number, amplitude: number, frequency: number): number {
  const A = amplitude * 30
  const omega = 2 * Math.PI * frequency
  const k = omega / 80
  return A * Math.sin(k * x - omega * t)
      + A * 0.3 * Math.sin(2 * k * x - 1.8 * omega * t + 0.5)
      + A * 0.15 * Math.sin(3.2 * k * x - 2.5 * omega * t + 1.2)
}

export function calculateChamberWaterLevel(t: number, amplitude: number, frequency: number): number {
  const A = amplitude * 30
  const omega = 2 * Math.PI * frequency
  return A * Math.sin(-omega * t)
      + A * 0.3 * Math.sin(-1.8 * omega * t + 0.5)
}

export function calculateWaterColumnVelocity(t: number, amplitude: number, frequency: number): number {
  const A = amplitude * 30
  const omega = 2 * Math.PI * frequency
  return -A * omega * Math.cos(-omega * t)
      - A * 0.3 * 1.8 * omega * Math.cos(-1.8 * omega * t + 0.5)
}

export function calculateChamberPressure(t: number, amplitude: number, frequency: number): number {
  const velocity = calculateWaterColumnVelocity(t, amplitude, frequency)
  return -velocity * 0.08
}

export function calculateTurbineRPM(t: number, amplitude: number, frequency: number): number {
  const pressure = calculateChamberPressure(t, amplitude, frequency)
  return Math.abs(pressure) * 250
}

export function calculateInstantPower(t: number, amplitude: number, frequency: number): number {
  const rpm = calculateTurbineRPM(t, amplitude, frequency)
  const pressure = calculateChamberPressure(t, amplitude, frequency)
  return rpm * Math.abs(pressure) * 0.01
}

export function getCurrentPhase(t: number, frequency: number): Phase {
  const omega = 2 * Math.PI * frequency
  const sinVal = Math.sin(-omega * t)
  const cosVal = Math.cos(-omega * t)
  if (sinVal > 0.2 && cosVal < 0) return 'rising'
  if (sinVal > 0.2 && cosVal >= 0) return 'crest'
  if (sinVal < -0.2 && cosVal > 0) return 'falling'
  return 'trough'
}
