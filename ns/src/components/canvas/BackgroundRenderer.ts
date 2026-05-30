import type { Star } from '@/types/magnetic';
import { COLORS } from '@/utils/colors';

export class BackgroundRenderer {
  private stars: Star[] = [];
  private starCount: number = 100;

  init(canvasWidth: number, canvasHeight: number): void {
    this.stars = [];
    for (let i = 0; i < this.starCount; i++) {
      this.stars.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: 0.5 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.4,
        speed: 0.05 + Math.random() * 0.1
      });
    }
  }

  update(canvasWidth: number, canvasHeight: number, dt: number): void {
    for (const star of this.stars) {
      star.x += star.speed * dt * 10;
      star.y += star.speed * dt * 5;
      
      if (star.x > canvasWidth) star.x = 0;
      if (star.y > canvasHeight) star.y = 0;
    }
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    const { width, height } = ctx.canvas;
    
    const bgGradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) * 0.8
    );
    bgGradient.addColorStop(0, COLORS.backgroundAlt);
    bgGradient.addColorStop(0.5, COLORS.background);
    bgGradient.addColorStop(1, '#050a14');
    
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const noiseGradient = ctx.createRadialGradient(
      width / 2, height / 2, 100,
      width / 2, height / 2, Math.max(width, height) * 0.6
    );
    noiseGradient.addColorStop(0, 'rgba(6, 182, 212, 0.03)');
    noiseGradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.02)');
    noiseGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = noiseGradient;
    ctx.fillRect(0, 0, width, height);

    for (const star of this.stars) {
      const twinkle = 0.7 + Math.sin(time * 2 + star.x * 0.1) * 0.3;
      const alpha = star.opacity * twinkle;
      
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(100, 116, 139, 0.05)';
    ctx.lineWidth = 1;
    
    const gridSize = 50;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  drawVignette(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    
    const vignetteGradient = ctx.createRadialGradient(
      width / 2, height / 2, height * 0.2,
      width / 2, height / 2, Math.max(width, height) * 0.8
    );
    vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, width, height);
  }
}
