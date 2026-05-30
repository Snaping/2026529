import type { FieldLine, MagnetConfig } from '@/types/magnetic';
import { generateFieldLines, generateFieldLineAnimation } from '@/physics/FieldLineTracer';
import { getFieldLineColor, COLORS } from '@/utils/colors';
import { easeInOutCubic } from '@/utils/math';

export class FieldLineRenderer {
  private lines: FieldLine[] = [];
  private cachedMagnetKey: string = '';
  private cachedSize: { width: number; height: number } = { width: 0, height: 0 };
  private cachedDensity: number = 0;

  update(
    magnet: MagnetConfig,
    canvasWidth: number,
    canvasHeight: number,
    density: number
  ): void {
    const magnetKey = `${magnet.type}-${magnet.rotation}-${magnet.strength}-${magnet.position.x}-${magnet.position.y}`;
    const sizeKey = `${canvasWidth}-${canvasHeight}`;

    if (
      magnetKey !== this.cachedMagnetKey ||
      sizeKey !== `${this.cachedSize.width}-${this.cachedSize.height}` ||
      density !== this.cachedDensity
    ) {
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      
      const positionedMagnet = {
        ...magnet,
        position: { x: centerX, y: centerY }
      };
      
      this.lines = generateFieldLines(positionedMagnet, canvasWidth, canvasHeight, density);
      this.cachedMagnetKey = magnetKey;
      this.cachedSize = { width: canvasWidth, height: canvasHeight };
      this.cachedDensity = density;
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    animationProgress: number,
    opacity: number,
    time: number
  ): void {
    if (this.lines.length === 0) return;

    const easedProgress = easeInOutCubic(Math.min(animationProgress, 1));

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let lineIndex = 0; lineIndex < this.lines.length; lineIndex++) {
      const line = this.lines[lineIndex];
      const visiblePoints = generateFieldLineAnimation(line, easedProgress);
      
      if (visiblePoints.length < 2) continue;

      const lineDelay = (lineIndex / this.lines.length) * 0.3;
      const lineProgress = Math.max(0, Math.min(1, (easedProgress - lineDelay) / (1 - lineDelay)));
      
      if (lineProgress <= 0) continue;

      const visibleCount = Math.floor(visiblePoints.length * lineProgress);
      if (visibleCount < 2) continue;

      const pointsToDraw = visiblePoints.slice(0, visibleCount);

      ctx.beginPath();
      ctx.moveTo(pointsToDraw[0].x, pointsToDraw[0].y);

      for (let i = 1; i < pointsToDraw.length; i++) {
        const point = pointsToDraw[i];
        ctx.lineTo(point.x, point.y);
      }

      const startColor = getFieldLineColor(line.startPole, 0);
      const endColor = getFieldLineColor(line.startPole, 1);
      
      const gradient = ctx.createLinearGradient(
        pointsToDraw[0].x, pointsToDraw[0].y,
        pointsToDraw[pointsToDraw.length - 1].x, pointsToDraw[pointsToDraw.length - 1].y
      );
      gradient.addColorStop(0, startColor);
      gradient.addColorStop(0.5, COLORS.fieldLine);
      gradient.addColorStop(1, endColor);

      const pulse = 0.8 + Math.sin(time * 3 + lineIndex * 0.5) * 0.2;
      const lineWidth = 1.5 * pulse;

      ctx.strokeStyle = gradient;
      ctx.lineWidth = lineWidth;
      ctx.globalAlpha = opacity * 0.8;
      ctx.shadowColor = COLORS.fieldLineGlow;
      ctx.shadowBlur = 8;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = lineWidth * 0.5;
      ctx.stroke();

      if (lineProgress > 0.1 && lineProgress < 1) {
        const arrowIndex = Math.min(
          Math.floor(pointsToDraw.length * 0.7),
          pointsToDraw.length - 3
        );
        if (arrowIndex > 0) {
          this.drawArrowHead(
            ctx,
            pointsToDraw[arrowIndex],
            pointsToDraw[arrowIndex + 1],
            line.startPole
          );
        }
      }
    }

    ctx.restore();
  }

  private drawArrowHead(
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number },
    pole: 'N' | 'S'
  ): void {
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const arrowSize = 6;

    ctx.save();
    ctx.translate(to.x, to.y);
    ctx.rotate(angle);

    const gradient = ctx.createLinearGradient(-arrowSize, 0, arrowSize, 0);
    gradient.addColorStop(0, pole === 'N' ? COLORS.northPole : COLORS.southPole);
    gradient.addColorStop(1, COLORS.fieldLine);

    ctx.fillStyle = gradient;
    ctx.shadowColor = pole === 'N' ? COLORS.northPoleGlow : COLORS.southPoleGlow;
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.moveTo(arrowSize, 0);
    ctx.lineTo(-arrowSize, -arrowSize * 0.6);
    ctx.lineTo(-arrowSize * 0.5, 0);
    ctx.lineTo(-arrowSize, arrowSize * 0.6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  getLines(): FieldLine[] {
    return this.lines;
  }

  clear(): void {
    this.lines = [];
    this.cachedMagnetKey = '';
  }
}
