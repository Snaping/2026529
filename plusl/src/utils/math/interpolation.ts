export function linearInterpolate(x: number, x0: number, x1: number, y0: number, y1: number): number {
  if (x1 === x0) return y0;
  return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
}

export function bilinearInterpolate(
  x: number, y: number,
  x0: number, y0: number, x1: number, y1: number,
  v00: number, v10: number, v01: number, v11: number
): number {
  const fx = (x - x0) / (x1 - x0);
  const fy = (y - y0) / (y1 - y0);
  
  const v0 = v00 * (1 - fx) + v10 * fx;
  const v1 = v01 * (1 - fx) + v11 * fx;
  
  return v0 * (1 - fy) + v1 * fy;
}

export function cubicInterpolate(
  x: number,
  x0: number, x1: number, x2: number, x3: number,
  y0: number, y1: number, y2: number, y3: number
): number {
  const t = (x - x1) / (x2 - x1);
  const t2 = t * t;
  const t3 = t2 * t;
  
  const a0 = -0.5 * y0 + 1.5 * y1 - 1.5 * y2 + 0.5 * y3;
  const a1 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
  const a2 = -0.5 * y0 + 0.5 * y2;
  const a3 = y1;
  
  return a0 * t3 + a1 * t2 + a2 * t + a3;
}

export function interpolateArray(x: number, xs: number[], ys: number[]): number {
  if (xs.length !== ys.length || xs.length === 0) {
    return 0;
  }
  
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  
  let lower = 0;
  let upper = xs.length - 1;
  
  while (upper - lower > 1) {
    const mid = Math.floor((lower + upper) / 2);
    if (xs[mid] <= x) {
      lower = mid;
    } else {
      upper = mid;
    }
  }
  
  return linearInterpolate(x, xs[lower], xs[upper], ys[lower], ys[upper]);
}

export function resampleArray(
  data: number[],
  targetLength: number,
  method: 'linear' | 'cubic' = 'linear'
): number[] {
  const result: number[] = new Array(targetLength);
  const scale = (data.length - 1) / (targetLength - 1);
  
  for (let i = 0; i < targetLength; i++) {
    const x = i * scale;
    
    if (method === 'cubic' && data.length >= 4) {
      const x0 = Math.max(0, Math.floor(x) - 1);
      const x1 = Math.max(0, Math.floor(x));
      const x2 = Math.min(data.length - 1, Math.floor(x) + 1);
      const x3 = Math.min(data.length - 1, Math.floor(x) + 2);
      
      result[i] = cubicInterpolate(
        x, x0, x1, x2, x3,
        data[x0], data[x1], data[x2], data[x3]
      );
    } else {
      const x0 = Math.floor(x);
      const x1 = Math.min(data.length - 1, x0 + 1);
      result[i] = linearInterpolate(x, x0, x1, data[x0], data[x1]);
    }
  }
  
  return result;
}

export function linspace(start: number, end: number, count: number): number[] {
  const result: number[] = new Array(count);
  const step = (end - start) / (count - 1);
  
  for (let i = 0; i < count; i++) {
    result[i] = start + i * step;
  }
  
  return result;
}

export function logspace(start: number, end: number, count: number): number[] {
  const result: number[] = new Array(count);
  const step = (Math.log10(end) - Math.log10(start)) / (count - 1);
  
  for (let i = 0; i < count; i++) {
    result[i] = Math.pow(10, Math.log10(start) + i * step);
  }
  
  return result;
}
