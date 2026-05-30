import { radialWaveFunction, realSphericalHarmonic, waveFunction, getSamplingRadius } from './quantum.js';

const cloudCache = new Map();

function cacheKey(orbitalKey, numPoints) {
  return `${orbitalKey}:${numPoints}`;
}

export function getCachedCloud(orbitalKey, numPoints) {
  return cloudCache.get(cacheKey(orbitalKey, numPoints)) || null;
}

function buildRadialCDF(n, l, maxR, numBins = 800) {
  const dr = maxR / numBins;
  const weights = new Float64Array(numBins);

  for (let i = 0; i < numBins; i++) {
    const r = (i + 0.5) * dr;
    const R = radialWaveFunction(n, l, r);
    weights[i] = r * r * R * R * dr;
  }

  const cdf = new Float64Array(numBins);
  cdf[0] = weights[0];
  for (let i = 1; i < numBins; i++) {
    cdf[i] = cdf[i - 1] + weights[i];
  }

  const total = cdf[numBins - 1];
  if (total > 0) {
    for (let i = 0; i < numBins; i++) {
      cdf[i] /= total;
    }
  }

  return { cdf, dr, numBins };
}

function sampleRadial(cdfData) {
  const { cdf, dr, numBins } = cdfData;
  const u = Math.random();

  let lo = 0, hi = numBins - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cdf[mid] < u) lo = mid + 1;
    else hi = mid;
  }

  const prevCdf = lo > 0 ? cdf[lo - 1] : 0;
  const curCdf = cdf[lo];
  const frac = curCdf > prevCdf ? (u - prevCdf) / (curCdf - prevCdf) : 0;

  return (lo + frac) * dr;
}

function findAngularMax(l, m, numSamples = 8000) {
  let maxVal = 0;
  for (let i = 0; i < numSamples; i++) {
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = Math.random() * 2 * Math.PI;
    const Y = realSphericalHarmonic(l, m, theta, phi);
    const val = Y * Y * Math.sin(theta);
    if (val > maxVal) maxVal = val;
  }
  return maxVal * 1.15;
}

function sampleAngular(l, m, angularMax) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = Math.random() * 2 * Math.PI;
    const Y = realSphericalHarmonic(l, m, theta, phi);
    const val = Y * Y * Math.sin(theta);
    if (Math.random() * angularMax < val) {
      return { theta, phi, Y };
    }
  }
  const theta = Math.acos(2 * Math.random() - 1);
  const phi = Math.random() * 2 * Math.PI;
  const Y = realSphericalHarmonic(l, m, theta, phi);
  return { theta, phi, Y };
}

function computePointColor(psi, normalizedDensity) {
  const sign = psi >= 0 ? 1 : -1;
  if (sign >= 0) {
    return [
      0.3 + 0.7 * normalizedDensity,
      0.5 + 0.5 * normalizedDensity,
      1.0,
    ];
  }
  return [
    1.0,
    0.3 + 0.4 * (1 - normalizedDensity),
    0.4 + 0.4 * (1 - normalizedDensity),
  ];
}

function computeUniformColor(normalizedDensity) {
  return [
    0.35 + 0.65 * normalizedDensity,
    0.55 + 0.45 * normalizedDensity,
    1.0,
  ];
}

export function generateElectronCloudSync(orbital, numPoints) {
  const { n, l, m } = orbital;
  const maxR = getSamplingRadius(n);
  const radialCDF = buildRadialCDF(n, l, maxR);
  const angularMax = findAngularMax(l, m);

  let maxPsiSq = 0;
  const probeR = sampleRadial(radialCDF);
  const probeAngular = sampleAngular(l, m, angularMax);
  const probePsi = waveFunction(n, l, m, probeR, probeAngular.theta, probeAngular.phi);
  maxPsiSq = probePsi * probePsi * 1.5;

  for (let i = 0; i < 500; i++) {
    const r = sampleRadial(radialCDF);
    const { theta, phi } = sampleAngular(l, m, angularMax);
    const psi = waveFunction(n, l, m, r, theta, phi);
    const psiSq = psi * psi;
    if (psiSq > maxPsiSq) maxPsiSq = psiSq;
  }
  maxPsiSq *= 1.05;

  const positions = new Float32Array(numPoints * 3);
  const colors = new Float32Array(numPoints * 3);
  const alphas = new Float32Array(numPoints);

  for (let i = 0; i < numPoints; i++) {
    const r = sampleRadial(radialCDF);
    const { theta, phi } = sampleAngular(l, m, angularMax);

    const sinTheta = Math.sin(theta);
    const idx = i * 3;
    positions[idx] = r * sinTheta * Math.cos(phi);
    positions[idx + 1] = r * sinTheta * Math.sin(phi);
    positions[idx + 2] = r * Math.cos(theta);

    const psi = waveFunction(n, l, m, r, theta, phi);
    const psiSq = psi * psi;
    const normalizedDensity = maxPsiSq > 0 ? Math.min(psiSq / maxPsiSq, 1.0) : 0.5;

    const c = computePointColor(psi, normalizedDensity);
    colors[idx] = c[0];
    colors[idx + 1] = c[1];
    colors[idx + 2] = c[2];

    alphas[i] = 0.15 + 0.85 * normalizedDensity;
  }

  const result = {
    positions,
    colors,
    alphas,
    count: numPoints,
    maxPsiSq,
  };

  return result;
}

export function generateElectronCloudAsync(orbital, orbitalKey, numPoints, onProgress) {
  const cached = getCachedCloud(orbitalKey, numPoints);
  if (cached) {
    if (onProgress) onProgress(1);
    return Promise.resolve(cached);
  }

  const { n, l, m } = orbital;
  const maxR = getSamplingRadius(n);
  const radialCDF = buildRadialCDF(n, l, maxR);
  const angularMax = findAngularMax(l, m);

  let maxPsiSq = 0;
  for (let i = 0; i < 500; i++) {
    const r = sampleRadial(radialCDF);
    const { theta, phi } = sampleAngular(l, m, angularMax);
    const psi = waveFunction(n, l, m, r, theta, phi);
    const psiSq = psi * psi;
    if (psiSq > maxPsiSq) maxPsiSq = psiSq;
  }
  maxPsiSq *= 1.05;

  const positions = new Float32Array(numPoints * 3);
  const colors = new Float32Array(numPoints * 3);
  const alphas = new Float32Array(numPoints);

  let generated = 0;

  return new Promise((resolve) => {
    function processBatch() {
      const deadline = performance.now() + 12;
      const batchSize = 800;

      while (generated < numPoints && performance.now() < deadline) {
        const end = Math.min(generated + batchSize, numPoints);

        for (let i = generated; i < end; i++) {
          const r = sampleRadial(radialCDF);
          const { theta, phi } = sampleAngular(l, m, angularMax);

          const sinTheta = Math.sin(theta);
          const idx = i * 3;
          positions[idx] = r * sinTheta * Math.cos(phi);
          positions[idx + 1] = r * sinTheta * Math.sin(phi);
          positions[idx + 2] = r * Math.cos(theta);

          const psi = waveFunction(n, l, m, r, theta, phi);
          const psiSq = psi * psi;
          const normalizedDensity = maxPsiSq > 0 ? Math.min(psiSq / maxPsiSq, 1.0) : 0.5;

          const c = computePointColor(psi, normalizedDensity);
          colors[idx] = c[0];
          colors[idx + 1] = c[1];
          colors[idx + 2] = c[2];

          alphas[i] = 0.15 + 0.85 * normalizedDensity;
        }

        generated = end;
      }

      if (onProgress) {
        onProgress(generated / numPoints);
      }

      if (generated < numPoints) {
        requestAnimationFrame(processBatch);
      } else {
        const result = {
          positions,
          colors,
          alphas,
          count: numPoints,
          maxPsiSq,
        };
        cloudCache.set(cacheKey(orbitalKey, numPoints), result);
        resolve(result);
      }
    }

    requestAnimationFrame(processBatch);
  });
}

export function generatePreview(orbital, previewCount = 3000) {
  return generateElectronCloudSync(orbital, previewCount);
}

export function applyUniformColors(cloudData) {
  const colors = new Float32Array(cloudData.count * 3);
  for (let i = 0; i < cloudData.count; i++) {
    const d = cloudData.alphas[i];
    const idx = i * 3;
    const c = computeUniformColor(d);
    colors[idx] = c[0];
    colors[idx + 1] = c[1];
    colors[idx + 2] = c[2];
  }
  return colors;
}
