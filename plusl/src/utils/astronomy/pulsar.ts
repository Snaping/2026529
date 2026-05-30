import type { PulsarParams, PulsarData } from '../../types/astronomy';
import { gaussian, generateGaussianPulse, computeSpectrum, normalize } from '../math/fft';
import { linspace } from '../math/interpolation';

const DISPERSION_CONSTANT = 4.148808e3;

export function generatePulsarSignal(
  params: PulsarParams,
  duration: number,
  sampleRate: number
): {
  timeSeries: number[];
  timeStamps: number[];
} {
  const numSamples = Math.floor(duration * sampleRate);
  const timeSeries: number[] = new Array(numSamples);
  const timeStamps = linspace(0, duration, numSamples);
  
  const pulseWidthSec = params.pulseWidth * params.period;
  const pulseSamples = Math.floor(pulseWidthSec * sampleRate * 3);
  const pulseShape = generateGaussianPulse(pulseWidthSec, 1, pulseSamples);
  
  const numPeriods = Math.ceil(duration / params.period);
  
  for (let i = 0; i < numSamples; i++) {
    timeSeries[i] = 0;
  }
  
  for (let p = 0; p < numPeriods; p++) {
    const pulseCenter = p * params.period + params.period / 2;
    const centerSample = Math.floor(pulseCenter * sampleRate);
    
    for (let j = 0; j < pulseSamples; j++) {
      const sampleIndex = centerSample - Math.floor(pulseSamples / 2) + j;
      if (sampleIndex >= 0 && sampleIndex < numSamples) {
        timeSeries[sampleIndex] += pulseShape[j];
      }
    }
  }
  
  if (params.dispersionMeasure > 0) {
    const dispersed = applyDispersion(timeSeries, timeStamps, params.dispersionMeasure, sampleRate);
    return { timeSeries: dispersed, timeStamps };
  }
  
  if (params.noiseLevel > 0) {
    for (let i = 0; i < numSamples; i++) {
      timeSeries[i] += gaussianNoise(params.noiseLevel);
    }
  }
  
  return { timeSeries, timeStamps };
}

export function applyDispersion(
  timeSeries: number[],
  timeStamps: number[],
  dispersionMeasure: number,
  sampleRate: number
): number[] {
  const result = new Array(timeSeries.length).fill(0);
  const numFreqBins = 128;
  const freqStart = 300;
  const freqEnd = 1500;
  
  for (let f = 0; f < numFreqBins; f++) {
    const freq = freqStart + (freqEnd - freqStart) * f / numFreqBins;
    const delay = DISPERSION_CONSTANT * dispersionMeasure / (freq * freq);
    
    const delaySamples = Math.floor(delay * sampleRate);
    
    for (let i = 0; i < timeSeries.length; i++) {
      const srcIndex = i - delaySamples;
      if (srcIndex >= 0 && srcIndex < timeSeries.length) {
        result[i] += timeSeries[srcIndex] * (1 - Math.abs(f - numFreqBins / 2) / numFreqBins);
      }
    }
  }
  
  return normalize(result);
}

export function gaussianNoise(std: number): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v) * std;
}

export function foldData(
  timeSeries: number[],
  timeStamps: number[],
  period: number,
  numBins: number = 100,
  numSubIntegrations: number = 32
): {
  foldedData: number[][];
  foldedPhase: number[];
} {
  const foldedData: number[][] = new Array(numSubIntegrations);
  const foldedPhase = linspace(0, 1, numBins);
  
  for (let s = 0; s < numSubIntegrations; s++) {
    foldedData[s] = new Array(numBins).fill(0);
  }
  
  const counts: number[][] = new Array(numSubIntegrations);
  for (let s = 0; s < numSubIntegrations; s++) {
    counts[s] = new Array(numBins).fill(0);
  }
  
  const totalDuration = timeStamps[timeStamps.length - 1];
  const subIntDuration = totalDuration / numSubIntegrations;
  
  for (let i = 0; i < timeSeries.length; i++) {
    const t = timeStamps[i];
    const phase = (t % period) / period;
    const binIndex = Math.floor(phase * numBins);
    const subIntIndex = Math.min(Math.floor(t / subIntDuration), numSubIntegrations - 1);
    
    if (binIndex >= 0 && binIndex < numBins) {
      foldedData[subIntIndex][binIndex] += timeSeries[i];
      counts[subIntIndex][binIndex]++;
    }
  }
  
  for (let s = 0; s < numSubIntegrations; s++) {
    for (let b = 0; b < numBins; b++) {
      if (counts[s][b] > 0) {
        foldedData[s][b] /= counts[s][b];
      }
    }
  }
  
  return { foldedData, foldedPhase };
}

export function generatePulsarData(
  params: PulsarParams,
  duration: number = 10,
  sampleRate: number = 1000
): PulsarData {
  const { timeSeries, timeStamps } = generatePulsarSignal(params, duration, sampleRate);
  const spectrum = computeSpectrum(timeSeries, sampleRate);
  const folded = foldData(timeSeries, timeStamps, params.period);
  
  return {
    timeSeries,
    timeStamps,
    frequencies: spectrum.frequencies,
    spectrum: spectrum.magnitudes,
    foldedData: folded.foldedData,
    foldedPhase: folded.foldedPhase,
    phase: folded.foldedPhase
  };
}

export function getPulsePhase(time: number, period: number): number {
  return (time % period) / period;
}

export function isBeamOnTarget(
  rotationPhase: number,
  beamAngle: number,
  observerAngle: number = 0
): boolean {
  const angleDiff = Math.abs(rotationPhase - observerAngle);
  const normalizedDiff = Math.min(angleDiff, 1 - angleDiff);
  return normalizedDiff * 2 * Math.PI < beamAngle / 2;
}

export function calculateCharacteristicAge(period: number, periodDerivative: number): number {
  return period / (2 * periodDerivative) / (365.25 * 24 * 3600);
}

export function calculateMagneticField(period: number, periodDerivative: number): number {
  return 3.2e19 * Math.sqrt(period * periodDerivative);
}

export function calculateLuminosity(period: number, periodDerivative: number): number {
  return 4 * Math.PI * Math.PI * 1e45 * periodDerivative / Math.pow(period, 3);
}

export function getDispersionDelay(
  dispersionMeasure: number,
  freqLow: number,
  freqHigh: number
): number {
  return DISPERSION_CONSTANT * dispersionMeasure * (1 / (freqLow * freqLow) - 1 / (freqHigh * freqHigh)) / 1000;
}
