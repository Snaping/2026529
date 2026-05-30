export class Complex {
  constructor(public real: number, public imag: number = 0) {}

  add(other: Complex): Complex {
    return new Complex(this.real + other.real, this.imag + other.imag);
  }

  subtract(other: Complex): Complex {
    return new Complex(this.real - other.real, this.imag - other.imag);
  }

  multiply(other: Complex): Complex {
    return new Complex(
      this.real * other.real - this.imag * other.imag,
      this.real * other.imag + this.imag * other.real
    );
  }

  magnitude(): number {
    return Math.sqrt(this.real * this.real + this.imag * this.imag);
  }

  phase(): number {
    return Math.atan2(this.imag, this.real);
  }
}

export function fft(input: Complex[]): Complex[] {
  const n = input.length;
  
  if (n === 1) {
    return input;
  }
  
  if ((n & (n - 1)) !== 0) {
    throw new Error('FFT input length must be a power of 2');
  }
  
  const even: Complex[] = [];
  const odd: Complex[] = [];
  
  for (let i = 0; i < n; i += 2) {
    even.push(input[i]);
    odd.push(input[i + 1]);
  }
  
  const fftEven = fft(even);
  const fftOdd = fft(odd);
  
  const result: Complex[] = new Array(n);
  
  for (let k = 0; k < n / 2; k++) {
    const angle = -2 * Math.PI * k / n;
    const twiddle = new Complex(Math.cos(angle), Math.sin(angle));
    const oddTerm = twiddle.multiply(fftOdd[k]);
    
    result[k] = fftEven[k].add(oddTerm);
    result[k + n / 2] = fftEven[k].subtract(oddTerm);
  }
  
  return result;
}

export function computeSpectrum(timeSeries: number[], sampleRate: number): {
  frequencies: number[];
  magnitudes: number[];
  peakFrequency: number;
} {
  const n = timeSeries.length;
  const paddedLength = 1 << Math.ceil(Math.log2(n));
  
  const input: Complex[] = new Array(paddedLength);
  for (let i = 0; i < paddedLength; i++) {
    input[i] = new Complex(i < n ? timeSeries[i] : 0);
  }
  
  const fftResult = fft(input);
  const magnitudes: number[] = [];
  const frequencies: number[] = [];
  
  for (let i = 0; i < paddedLength / 2; i++) {
    magnitudes.push(fftResult[i].magnitude() / paddedLength);
    frequencies.push(i * sampleRate / paddedLength);
  }
  
  let peakFrequency = 0;
  let peakMagnitude = 0;
  for (let i = 1; i < magnitudes.length; i++) {
    if (magnitudes[i] > peakMagnitude) {
      peakMagnitude = magnitudes[i];
      peakFrequency = frequencies[i];
    }
  }
  
  return { frequencies, magnitudes, peakFrequency };
}

export function nextPowerOfTwo(n: number): number {
  return 1 << Math.ceil(Math.log2(n));
}

export function normalize(data: number[]): number[] {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  return data.map(v => (v - min) / range);
}

export function smooth(data: number[], windowSize: number = 5): number[] {
  const result: number[] = [];
  const half = Math.floor(windowSize / 2);
  
  for (let i = 0; i < data.length; i++) {
    let sum = 0;
    let count = 0;
    
    for (let j = i - half; j <= i + half; j++) {
      if (j >= 0 && j < data.length) {
        sum += data[j];
        count++;
      }
    }
    
    result.push(sum / count);
  }
  
  return result;
}

export function gaussian(x: number, mean: number, std: number): number {
  return Math.exp(-0.5 * Math.pow((x - mean) / std, 2)) / (std * Math.sqrt(2 * Math.PI));
}

export function generateGaussianPulse(
  width: number,
  amplitude: number = 1,
  samples: number = 100
): number[] {
  const std = width / 6;
  const result: number[] = [];
  
  for (let i = 0; i < samples; i++) {
    const x = (i / samples - 0.5) * width * 3;
    result.push(amplitude * gaussian(x, 0, std));
  }
  
  return result;
}
