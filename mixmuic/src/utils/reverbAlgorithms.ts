import { RoomParams, Reflection } from '@/types/audio';
import { MATERIAL_PRESETS } from './materialPresets';
import {
  calculateRT60,
  calculateReflectionGain,
  generatePinkNoise,
  normalize,
  lerp,
} from './audioMath';

export const generateImpulseResponse = (
  params: RoomParams,
  sampleRate: number
): Float32Array => {
  const { roomSize, wallMaterial, decayTime, preDelay, diffusion } = params;
  
  const material = MATERIAL_PRESETS[wallMaterial];
  const irLength = calculateRT60(decayTime * 1.5, sampleRate);
  const ir = new Float32Array(irLength);
  
  const preDelaySamples = Math.floor((preDelay / 1000) * sampleRate);
  const directSoundSample = preDelaySamples;
  
  if (directSoundSample < irLength) {
    ir[directSoundSample] = 1.0;
  }
  
  const earlyReflections = generateEarlyReflections(params, sampleRate);
  earlyReflections.forEach(reflection => {
    const sampleIndex = directSoundSample + Math.floor(reflection.time * sampleRate);
    if (sampleIndex < irLength) {
      ir[sampleIndex] += reflection.amplitude;
    }
  });
  
  const lateReverbStart = directSoundSample + Math.floor(0.08 * sampleRate);
  const lateReverb = generateLateReverb(
    decayTime,
    diffusion,
    material.reflection,
    sampleRate,
    irLength - lateReverbStart
  );
  
  for (let i = 0; i < lateReverb.length && lateReverbStart + i < irLength; i++) {
    ir[lateReverbStart + i] += lateReverb[i] * 0.3;
  }
  
  return normalize(ir);
};

export const generateEarlyReflections = (
  params: RoomParams,
  sampleRate: number
): Reflection[] => {
  const { roomSize, wallMaterial } = params;
  const material = MATERIAL_PRESETS[wallMaterial];
  const reflections: Reflection[] = [];
  
  const baseDelay = (roomSize / 10) * 0.01;
  const reflectionCount = Math.floor(8 + roomSize * 1.2);
  
  for (let i = 0; i < reflectionCount; i++) {
    const order = Math.floor(i / 4) + 1;
    const angle = (i / reflectionCount) * Math.PI * 2;
    const distanceMultiplier = 1 + order * (0.3 + roomSize * 0.05);
    
    const time = baseDelay * distanceMultiplier * (1 + Math.random() * 0.1);
    const gain = calculateReflectionGain(
      distanceMultiplier * 3,
      order,
      material.reflection
    ) * (0.8 + Math.random() * 0.4);
    
    reflections.push({
      time,
      amplitude: gain * 0.5,
      angle,
      order,
    });
  }
  
  return reflections.sort((a, b) => a.time - b.time);
};

export const generateLateReverb = (
  decayTime: number,
  diffusion: number,
  reflectionCoeff: number,
  sampleRate: number,
  length: number
): Float32Array => {
  const noise = generatePinkNoise(length);
  const envelope = new Float32Array(length);
  
  const diffusionSamples = Math.floor((diffusion / 100) * sampleRate * 0.05);
  
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    
    let attackEnv = 1;
    if (i < diffusionSamples) {
      attackEnv = i / diffusionSamples;
    }
    
    const decayEnv = Math.exp(-t * (6.9078 / decayTime));
    
    const freqDependentDecay = 1 - (1 - reflectionCoeff) * (t / decayTime);
    
    envelope[i] = attackEnv * decayEnv * freqDependentDecay;
  }
  
  const result = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    result[i] = noise[i] * envelope[i];
  }
  
  return result;
};

export const calculateFrequencyResponse = (
  ir: Float32Array,
  frequencies: number[],
  sampleRate: number
): { freq: number; db: number }[] => {
  const result: { freq: number; db: number }[] = [];
  
  const fftSize = Math.min(4096, Math.pow(2, Math.ceil(Math.log2(ir.length))));
  const paddedIR = new Float32Array(fftSize);
  paddedIR.set(ir.slice(0, Math.min(ir.length, fftSize)));
  
  for (const freq of frequencies) {
    const omega = (2 * Math.PI * freq) / sampleRate;
    let real = 0;
    let imag = 0;
    
    for (let i = 0; i < paddedIR.length; i++) {
      real += paddedIR[i] * Math.cos(omega * i);
      imag += paddedIR[i] * Math.sin(omega * i);
    }
    
    const magnitude = Math.sqrt(real * real + imag * imag);
    const db = magnitude > 0 ? 20 * Math.log10(magnitude) : -100;
    
    result.push({ freq, db });
  }
  
  return result;
};

export const calculateDryWetMix = (
  drySignal: Float32Array,
  wetSignal: Float32Array,
  mix: number
): Float32Array => {
  const mixNorm = mix / 100;
  const dryGain = Math.cos(mixNorm * Math.PI * 0.5);
  const wetGain = Math.sin(mixNorm * Math.PI * 0.5);
  
  const length = Math.min(drySignal.length, wetSignal.length);
  const result = new Float32Array(length);
  
  for (let i = 0; i < length; i++) {
    result[i] = drySignal[i] * dryGain + wetSignal[i] * wetGain;
  }
  
  return result;
};

export const simulateConvolution = (
  drySpectrum: Float32Array,
  ir: Float32Array,
  sampleRate: number
): Float32Array => {
  const result = new Float32Array(drySpectrum.length);
  const irLength = Math.min(ir.length, 1024);
  
  for (let i = 0; i < drySpectrum.length; i++) {
    let sum = 0;
    for (let j = 0; j < irLength && i - j >= 0; j++) {
      sum += drySpectrum[i - j] * ir[j];
    }
    result[i] = sum;
  }
  
  return normalize(result);
};

export const generateTestSignal = (
  type: 'sine' | 'square' | 'sawtooth' | 'noise',
  frequency: number,
  duration: number,
  sampleRate: number
): Float32Array => {
  const length = Math.floor(duration * sampleRate);
  const signal = new Float32Array(length);
  
  switch (type) {
    case 'sine':
      for (let i = 0; i < length; i++) {
        signal[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate);
      }
      break;
    case 'square':
      for (let i = 0; i < length; i++) {
        signal[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate) > 0 ? 1 : -1;
      }
      break;
    case 'sawtooth':
      for (let i = 0; i < length; i++) {
        const phase = (i * frequency / sampleRate) % 1;
        signal[i] = 2 * phase - 1;
      }
      break;
    case 'noise':
      for (let i = 0; i < length; i++) {
        signal[i] = Math.random() * 2 - 1;
      }
      break;
  }
  
  const fadeLength = Math.floor(0.01 * sampleRate);
  for (let i = 0; i < fadeLength && i < length; i++) {
    signal[i] *= i / fadeLength;
  }
  for (let i = 0; i < fadeLength && length - 1 - i >= 0; i++) {
    signal[length - 1 - i] *= i / fadeLength;
  }
  
  return signal;
};

export const calculateSpectrum = (
  signal: Float32Array,
  fftSize: number,
  sampleRate: number
): { magnitudes: Float32Array; frequencies: number[] } => {
  const window = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    window[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / (fftSize - 1)));
  }
  
  const windowedSignal = new Float32Array(fftSize);
  for (let i = 0; i < fftSize; i++) {
    windowedSignal[i] = (i < signal.length ? signal[i] : 0) * window[i];
  }
  
  const magnitudes = new Float32Array(fftSize / 2);
  const frequencies: number[] = [];
  
  for (let k = 0; k < fftSize / 2; k++) {
    let real = 0;
    let imag = 0;
    
    for (let n = 0; n < fftSize; n++) {
      const angle = -2 * Math.PI * k * n / fftSize;
      real += windowedSignal[n] * Math.cos(angle);
      imag += windowedSignal[n] * Math.sin(angle);
    }
    
    magnitudes[k] = Math.sqrt(real * real + imag * imag) / (fftSize / 2);
    frequencies.push((k * sampleRate) / fftSize);
  }
  
  return { magnitudes, frequencies };
};
