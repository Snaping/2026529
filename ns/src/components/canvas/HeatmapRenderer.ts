import type { MagnetConfig } from '@/types/magnetic';
import { getFieldAtPoint } from '@/physics/MagneticField';
import { heatmapColor, COLORS } from '@/utils/colors';

export class HeatmapRenderer {
  private offscreenCanvas: HTMLCanvasElement | null = null;
  private resolution: number = 8;
  private cachedMagnetKey: string = '';
  private cachedSize: { width: number; height: number } = { width: 0, height: 0 };
  private maxFieldValue: number = 0;

  update(
    magnet: MagnetConfig,
    canvasWidth: number,
    canvasHeight: number
  ): void {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    
    const positionedMagnet = {
      ...magnet,
      position: { x: centerX, y: centerY }
    };

    const magnetKey = `${magnet.type}-${magnet.rotation}-${magnet.strength}`;
    const sizeKey = `${canvasWidth}-${canvasHeight}`;

    if (
      magnetKey === this.cachedMagnetKey &&
      sizeKey === `${this.cachedSize.width}-${this.cachedSize.height}` &&
      this.offscreenCanvas
    ) {
      return;
    }

    if (!this.offscreenCanvas || 
        this.offscreenCanvas.width !== canvasWidth || 
        this.offscreenCanvas.height !== canvasHeight) {
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCanvas.width = canvasWidth;
      this.offscreenCanvas.height = canvasHeight;
    }

    const ctx = this.offscreenCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const gridWidth = Math.ceil(canvasWidth / this.resolution);
    const gridHeight = Math.ceil(canvasHeight / this.resolution);

    let maxVal = 0;
    const fieldValues: number[][] = [];

    for (let gy = 0; gy < gridHeight; gy++) {
      fieldValues[gy] = [];
      for (let gx = 0; gx < gridWidth; gx++) {
        const x = gx * this.resolution + this.resolution / 2;
        const y = gy * this.resolution + this.resolution / 2;
        
        const field = getFieldAtPoint(x, y, positionedMagnet);
        const magnitude = field.magnitude * 1e12;
        
        fieldValues[gy][gx] = magnitude;
        maxVal = Math.max(maxVal, magnitude);
      }
    }

    this.maxFieldValue = maxVal * 0.3;

    for (let gy = 0; gy < gridHeight; gy++) {
      for (let gx = 0; gx < gridWidth; gx++) {
        const x = gx * this.resolution;
        const y = gy * this.resolution;
        const value = fieldValues[gy][gx];
        
        const color = heatmapColor(value, this.maxFieldValue);
        
        ctx.fillStyle = color;
        ctx.fillRect(x, y, this.resolution, this.resolution);
      }
    }

    this.cachedMagnetKey = magnetKey;
    this.cachedSize = { width: canvasWidth, height: canvasHeight };
  }

  draw(
    ctx: CanvasRenderingContext2D,
    opacity: number,
    canvasWidth: number,
    canvasHeight: number
  ): void {
    if (!this.offscreenCanvas) return;

    ctx.save();
    ctx.globalAlpha = opacity;
    
    const gradient = ctx.createRadialGradient(
      canvasWidth / 2, canvasHeight / 2, 50,
      canvasWidth / 2, canvasHeight / 2, Math.max(canvasWidth, canvasHeight) * 0.7
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(10, 22, 40, 0.5)');

    ctx.drawImage(this.offscreenCanvas, 0, 0);
    
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.restore();
  }

  drawColorBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    ctx.save();

    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const color = heatmapColor(t * this.maxFieldValue, this.maxFieldValue);
      gradient.addColorStop(t, color);
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = COLORS.glassBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('弱', x + width + 8, y + 8);
    ctx.fillText('强', x + width + 8, y + height - 4);

    ctx.restore();
  }

  clear(): void {
    this.offscreenCanvas = null;
    this.cachedMagnetKey = '';
  }

  setResolution(res: number): void {
    this.resolution = Math.max(4, Math.min(32, res));
    this.cachedMagnetKey = '';
  }
}
