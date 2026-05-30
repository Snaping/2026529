export interface CanvasContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
}

export function setupCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): CanvasContext {
  const dpr = window.devicePixelRatio || 1;
  
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  
  return { ctx, width, height, dpr };
}

export function resizeCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasContext,
  width: number,
  height: number
): CanvasContext {
  const dpr = window.devicePixelRatio || 1;
  
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  
  context.ctx.setTransform(1, 0, 0, 1, 0, 0);
  context.ctx.scale(dpr, dpr);
  
  return { ...context, width, height };
}

export function clearCanvas(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.clearRect(0, 0, width, height);
}

export function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  brightness: number,
  color: string = '#e8ecff'
): void {
  ctx.save();
  ctx.globalAlpha = brightness;
  
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.3, color + '80');
  gradient.addColorStop(1, 'transparent');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, size * 3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  intensity: number = 1
): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color + Math.floor(intensity * 255).toString(16).padStart(2, '0'));
  gradient.addColorStop(0.5, color + Math.floor(intensity * 128).toString(16).padStart(2, '0'));
  gradient.addColorStop(1, 'transparent');
  
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawOrbit(
  ctx: CanvasRenderingContext2D,
  points: Array<{ x: number; y: number }>,
  color: string,
  lineWidth: number = 1,
  dashed: boolean = false
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  
  if (dashed) {
    ctx.setLineDash([5, 5]);
  }
  
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  
  ctx.stroke();
  ctx.restore();
}

export function drawBeam(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  beamWidth: number,
  length: number,
  color: string,
  intensity: number = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  
  const gradient = ctx.createLinearGradient(0, 0, length, 0);
  gradient.addColorStop(0, color + 'ff');
  gradient.addColorStop(0.3, color + '80');
  gradient.addColorStop(1, 'transparent');
  
  ctx.globalAlpha = intensity;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, -beamWidth / 2);
  ctx.lineTo(length, beamWidth / 2);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gridSize: number,
  color: string = '#2a3150',
  alpha: number = 0.3
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 0.5;
  
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  ctx.restore();
}

export function drawAxes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  xLabel: string,
  yLabel: string,
  color: string = '#4a9eff'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.fillStyle = color;
  ctx.font = '12px Inter, sans-serif';
  
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);
  ctx.stroke();
  
  ctx.fillText(xLabel, x + width - 30, y + 20);
  ctx.fillText(yLabel, x - 30, y - height + 10);
  
  ctx.restore();
}

export function drawWaveform(
  ctx: CanvasRenderingContext2D,
  data: number[],
  x: number,
  y: number,
  width: number,
  height: number,
  color: string = '#00d4ff',
  lineWidth: number = 2
): void {
  if (data.length === 0) return;
  
  ctx.save();
  
  const step = width / (data.length - 1);
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  
  ctx.beginPath();
  
  for (let i = 0; i < data.length; i++) {
    const px = x + i * step;
    const py = y - ((data[i] - min) / range) * height;
    
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  
  ctx.stroke();
  
  const gradient = ctx.createLinearGradient(0, y - height, 0, y);
  gradient.addColorStop(0, color + '40');
  gradient.addColorStop(1, 'transparent');
  
  ctx.fillStyle = gradient;
  ctx.lineTo(x + width, y);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
}

export function drawHistogram(
  ctx: CanvasRenderingContext2D,
  data: number[],
  x: number,
  y: number,
  width: number,
  height: number,
  color: string = '#00d4ff'
): void {
  if (data.length === 0) return;
  
  ctx.save();
  
  const barWidth = width / data.length;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  for (let i = 0; i < data.length; i++) {
    const barHeight = ((data[i] - min) / range) * height;
    const bx = x + i * barWidth;
    const by = y - barHeight;
    
    const gradient = ctx.createLinearGradient(bx, by, bx, y);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color + '40');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(bx + 1, by, barWidth - 2, barHeight);
  }
  
  ctx.restore();
}

export function drawHeatmap(
  ctx: CanvasRenderingContext2D,
  data: number[][],
  x: number,
  y: number,
  width: number,
  height: number,
  colorMap: (value: number) => string
): void {
  if (data.length === 0 || data[0].length === 0) return;
  
  ctx.save();
  
  const cellWidth = width / data[0].length;
  const cellHeight = height / data.length;
  
  for (let i = 0; i < data.length; i++) {
    for (let j = 0; j < data[i].length; j++) {
      const value = data[i][j];
      const cx = x + j * cellWidth;
      const cy = y + i * cellHeight;
      
      ctx.fillStyle = colorMap(value);
      ctx.fillRect(cx, cy, cellWidth, cellHeight);
    }
  }
  
  ctx.restore();
}

export function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fillColor: string,
  strokeColor?: string,
  lineWidth: number = 2
): void {
  ctx.save();
  
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  
  ctx.restore();
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string = '#e8ecff',
  fontSize: number = 14,
  align: CanvasTextAlign = 'left',
  baseline: CanvasTextBaseline = 'alphabetic'
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${fontSize}px Inter, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
  ctx.restore();
}
