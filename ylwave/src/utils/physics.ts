
export const SOLAR_MASS = 1.989e30;
export const G = 6.674e-11;
export const C = 299792458;
export const AU = 1.496e11;

export interface BlackHole {
  mass: number;
  position: [number, number, number];
  velocity: [number, number, number];
  eventHorizon: number;
}

export interface GravityWaveParams {
  amplitude: number;
  frequency: number;
  wavelength: number;
  speed: number;
}

export function calculateEventHorizon(massSolar: number): number {
  const massKg = massSolar * SOLAR_MASS;
  const schwarzschildRadius = (2 * G * massKg) / (C * C);
  return schwarzschildRadius / 1e9;
}

export function calculateOrbitalPeriod(
  mass1: number,
  mass2: number,
  separation: number
): number {
  const totalMass = (mass1 + mass2) * SOLAR_MASS;
  const sepMeters = separation * 1e9;
  return 2 * Math.PI * Math.sqrt(Math.pow(sepMeters, 3) / (G * totalMass));
}

export function calculateOrbitalFrequency(
  mass1: number,
  mass2: number,
  separation: number
): number {
  const period = calculateOrbitalPeriod(mass1, mass2, separation);
  return 1 / period;
}

export function calculateGravitationalWaveFrequency(
  mass1: number,
  mass2: number,
  separation: number
): number {
  return 2 * calculateOrbitalFrequency(mass1, mass2, separation);
}

export function calculateWaveAmplitude(
  mass1: number,
  mass2: number,
  separation: number,
  distance: number
): number {
  const m1 = mass1 * SOLAR_MASS;
  const m2 = mass2 * SOLAR_MASS;
  const sep = separation * 1e9;
  const dist = distance * 3.086e22;

  const chirpMass = Math.pow((m1 * m2), 3 / 5) / Math.pow((m1 + m2), 1 / 5);
  const omega = Math.sqrt((G * (m1 + m2)) / Math.pow(sep, 3));

  const amplitude = (4 * G / Math.pow(C, 4)) * (chirpMass * Math.pow(omega, 2 / 3)) / dist;
  return amplitude;
}

export function calculateStrain(
  time: number,
  amplitude: number,
  frequency: number,
  phase: number = 0
): number {
  return amplitude * Math.sin(2 * Math.PI * frequency * time + phase);
}

export function calculateBlackHolePositions(
  time: number,
  mass1: number,
  mass2: number,
  separation: number
): { bh1: [number, number, number]; bh2: [number, number, number] } {
  const totalMass = mass1 + mass2;
  const r1 = (separation * mass2) / totalMass;
  const r2 = (separation * mass1) / totalMass;

  const orbitalFreq = calculateOrbitalFrequency(mass1, mass2, separation);
  const angle = 2 * Math.PI * orbitalFreq * time;

  return {
    bh1: [
      -r1 * Math.cos(angle),
      -r1 * Math.sin(angle),
      0
    ],
    bh2: [
      r2 * Math.cos(angle),
      r2 * Math.sin(angle),
      0
    ]
  };
}

export function calculateWaveHeight(
  x: number,
  z: number,
  time: number,
  bh1Pos: [number, number, number],
  bh2Pos: [number, number, number],
  amplitude: number,
  frequency: number
): number {
  const centerX = (bh1Pos[0] + bh2Pos[0]) / 2;
  const centerZ = (bh1Pos[2] + bh2Pos[2]) / 2;

  const distance = Math.sqrt(
    Math.pow(x - centerX, 2) + Math.pow(z - centerZ, 2)
  );

  const wavelength = C / (frequency * 1e6);
  const decayFactor = Math.exp(-distance / 50);
  const wavePhase = (distance / wavelength) * 2 * Math.PI - time * frequency * 2;

  return amplitude * Math.sin(wavePhase) * decayFactor;
}

export function formatScientific(value: number, decimals: number = 2): string {
  if (value === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / Math.pow(10, exp);
  return `${mantissa.toFixed(decimals)} × 10^${exp}`;
}
