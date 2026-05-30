import { ColorMap, getColorFromMap } from './colorMaps';

export interface RenderParams {
  cRe: number;
  cIm: number;
  maxIterations: number;
  centerX: number;
  centerY: number;
  zoom: number;
  colorMap: ColorMap;
  colorOffset: number;
}

export class JuliaRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationId: number | null = null;
  private isRunning: boolean = false;
  private paramsRef: RenderParams | null = null;
  private lastFrameTime: number = 0;
  private fps: number = 0;
  private frameCount: number = 0;
  private fpsUpdateTime: number = 0;
  private onFpsCallback: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    this.ctx = ctx;
  }

  getFps(): number {
    return this.fps;
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
  }

  updateParams(params: RenderParams): void {
    this.paramsRef = { ...params };
  }

  getParams(): RenderParams | null {
    return this.paramsRef;
  }

  private iterate(x: number, y: number, cRe: number, cIm: number, maxIter: number): number {
    let x2 = x * x;
    let y2 = y * y;
    let iteration = 0;

    while (x2 + y2 <= 4 && iteration < maxIter) {
      y = 2 * x * y + cIm;
      x = x2 - y2 + cRe;
      x2 = x * x;
      y2 = y * y;
      iteration++;

      if (!isFinite(x) || !isFinite(y)) {
        return maxIter;
      }
    }

    if (iteration < maxIter && isFinite(x2 + y2) && x2 + y2 > 1) {
      const logZn = Math.log(x2 + y2) / 2;
      const nu = Math.log(logZn / Math.log(2)) / Math.log(2);
      if (isFinite(nu)) {
        iteration = iteration + 1 - nu;
      }
    }

    if (!isFinite(iteration) || iteration < 0) {
      return 0;
    }

    return iteration;
  }

  private renderFrame(params: RenderParams): void {
    const { cRe, cIm, maxIterations, centerX, centerY, zoom, colorMap, colorOffset } = params;
    const width = this.canvas.width;
    const height = this.canvas.height;

    if (width <= 0 || height <= 0) return;

    const aspectRatio = width / height;
    const baseScale = 2.5 / zoom;
    const scaleX = baseScale * aspectRatio;
    const scaleY = baseScale;

    const imageData = this.ctx.createImageData(width, height);
    const data = imageData.data;

    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        const x0 = (px / width - 0.5) * scaleX + centerX;
        const y0 = (py / height - 0.5) * scaleY + centerY;

        const iteration = this.iterate(x0, y0, cRe, cIm, maxIterations);
        const adjustedIteration = ((iteration + colorOffset * maxIterations) % maxIterations + maxIterations) % maxIterations;

        const [r, g, b] = getColorFromMap(adjustedIteration, maxIterations, colorMap, true);

        const index = (py * width + px) * 4;
        data[index] = r;
        data[index + 1] = g;
        data[index + 2] = b;
        data[index + 3] = 255;
      }
    }

    this.ctx.putImageData(imageData, 0, 0);
  }

  startLoop(onFps?: () => void): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.onFpsCallback = onFps ?? null;

    const animate = (time: number) => {
      if (!this.isRunning) return;

      this.frameCount++;
      if (time - this.fpsUpdateTime >= 1000) {
        this.fps = Math.round(this.frameCount * 1000 / (time - this.fpsUpdateTime));
        this.frameCount = 0;
        this.fpsUpdateTime = time;
        this.onFpsCallback?.();
      }

      const deltaTime = time - this.lastFrameTime;
      if (deltaTime >= 32 && this.paramsRef) {
        const animatedParams = {
          ...this.paramsRef,
          colorOffset: (time / 5000) % 1,
        };
        try {
          this.renderFrame(animatedParams);
        } catch {
          this.isRunning = false;
          return;
        }
        this.lastFrameTime = time;
      }

      this.animationId = requestAnimationFrame(animate);
    };

    this.animationId = requestAnimationFrame(animate);
  }

  stopLoop(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  renderStatic(params: RenderParams): void {
    this.paramsRef = params;
    try {
      this.renderFrame({ ...params, colorOffset: 0 });
    } catch {
      // silently handle render errors
    }
  }

  destroy(): void {
    this.stopLoop();
  }
}
