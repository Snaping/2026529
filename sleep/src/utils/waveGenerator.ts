export const generateWaveValue = (
  x: number,
  amplitude: number,
  frequency: number,
  phase: number,
  centerY: number
): number => {
  return centerY + Math.sin(x * frequency + phase) * amplitude;
};

export const generateCombinedWave = (
  x: number,
  waves: Array<{ amplitude: number; frequency: number; phase: number }>,
  centerY: number
): number => {
  let y = centerY;
  waves.forEach((wave) => {
    y += Math.sin(x * wave.frequency + wave.phase) * wave.amplitude;
  });
  return y;
};

export const addNoise = (value: number, noiseLevel: number): number => {
  return value + (Math.random() - 0.5) * noiseLevel;
};

export const smoothTransition = (
  currentValue: number,
  targetValue: number,
  smoothFactor: number
): number => {
  return currentValue + (targetValue - currentValue) * smoothFactor;
};

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};
