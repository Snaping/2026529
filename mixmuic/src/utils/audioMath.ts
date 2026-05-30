export const SOUND_SPEED = 343;

export const linToDb = (value: number): number => {
  if (value <= 0) return -100;
  return 20 * Math.log10(value);
};

export const dbToLin = (db: number): number => {
  return Math.pow(10, db / 20);
};

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const frequencyToBin = (freq: number, sampleRate: number, fftSize: number): number => {
  return Math.round((freq / sampleRate) * fftSize);
};

export const binToFrequency = (bin: number, sampleRate: number, fftSize: number): number => {
  return (bin * sampleRate) / fftSize;
};

export const smoothValue = (current: number, target: number, smoothing: number): number => {
  return current * smoothing + target * (1 - smoothing);
};

export const logScale = (value: number, min: number, max: number): number => {
  const minLog = Math.log(min);
  const maxLog = Math.log(max);
  const scale = (Math.log(value) - minLog) / (maxLog - minLog);
  return clamp(scale, 0, 1);
};

export const expScale = (value: number, min: number, max: number): number => {
  const minLog = Math.log(min);
  const maxLog = Math.log(max);
  return Math.exp(minLog + value * (maxLog - minLog));
};

export const normalize = (data: Float32Array): Float32Array => {
  let max = 0;
  for (let i = 0; i < data.length; i++) {
    const abs = Math.abs(data[i]);
    if (abs > max) max = abs;
  }
  if (max === 0) return data;
  const result = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) {
    result[i] = data[i] / max;
  }
  return result;
};

export const generateNoise = (length: number): Float32Array => {
  const noise = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    noise[i] = Math.random() * 2 - 1;
  }
  return noise;
};

export const generatePinkNoise = (length: number): Float32Array => {
  const noise = new Float32Array(length);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    noise[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  
  return normalize(noise);
};

export const calculateRT60 = (decayTime: number, sampleRate: number): number => {
  return Math.floor(decayTime * sampleRate);
};

export const calculateReflectionGain = (
  distance: number,
  reflectionCount: number,
  reflectionCoefficient: number
): number => {
  const distanceLoss = 1 / (1 + distance * 0.1);
  const reflectionLoss = Math.pow(reflectionCoefficient, reflectionCount);
  return distanceLoss * reflectionLoss;
};

export const getFrequencyBandIndex = (freq: number): number => {
  const bands = [125, 250, 500, 1000, 2000, 4000];
  for (let i = 0; i < bands.length; i++) {
    if (freq < bands[i]) return i;
  }
  return bands.length - 1;
};
