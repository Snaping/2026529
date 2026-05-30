interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const poggendorff: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;

    const gap = (params.gap ?? 80) * scale;
    const angle = (params.angle ?? 30) * Math.PI / 180;

    const cx = w / 2;
    const cy = h / 2;
    const barW = w * 0.12;
    const barH = h * 0.75;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const barTop = cy - barH / 2;
    const barBot = cy + barH / 2;

    ctx.fillStyle = '#1a1a2e';

    const gapTop = cy - gap / 2;
    const gapBot = cy + gap / 2;

    ctx.fillRect(cx - barW / 2, barTop, barW, gapTop - barTop);
    ctx.fillRect(cx - barW / 2, gapBot, barW, barBot - gapBot);

    const diagLen = (barH + gap) * 0.6;
    const dx = Math.cos(angle) * diagLen;
    const dy = Math.sin(angle) * diagLen;

    const leftBarRight = cx - barW / 2;
    const rightBarLeft = cx + barW / 2;

    const topLeftX = leftBarRight - dx;
    const topLeftY = gapTop - dy;
    ctx.strokeStyle = '#e06040';
    ctx.lineWidth = Math.max(3, scale * 3);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(topLeftX, topLeftY);
    ctx.lineTo(leftBarRight, gapTop);
    ctx.stroke();

    const bottomRightX = rightBarLeft + dx;
    const bottomRightY = gapBot + dy;
    ctx.beginPath();
    ctx.moveTo(rightBarLeft, gapBot);
    ctx.lineTo(bottomRightX, bottomRightY);
    ctx.stroke();
  },

  animate(canvas, params) {
    let frame = 0;
    let animId: number;
    const baseAngle = params.angle ?? 30;

    const loop = () => {
      frame++;
      const oscillation = Math.sin(frame * 0.02) * 15;
      const currentAngle = Math.max(15, Math.min(55, baseAngle + oscillation));
      this.render!(canvas, { ...params, angle: currentAngle });
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  },

  reveal(canvas) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;

    const cx = w / 2;
    const cy = h / 2;
    const barW = w * 0.12;

    const leftBarRight = cx - barW / 2;
    const rightBarLeft = cx + barW / 2;
    const gapTop = cy - 80 * scale / 2;
    const angle = 30 * Math.PI / 180;

    const dxPerDy = Math.cos(angle) / Math.sin(angle);

    const gapDy = gapTop - cy;
    const gapDx = dxPerDy * gapDy;

    const revealX1 = leftBarRight;
    const revealY1 = gapTop;
    const revealX2 = rightBarLeft;
    const revealY2 = gapTop + (rightBarLeft - leftBarRight) / dxPerDy;

    ctx.strokeStyle = 'rgba(50, 150, 255, 0.8)';
    ctx.lineWidth = Math.max(3, scale * 3);
    ctx.setLineDash([6, 4]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(revealX1, revealY1);
    ctx.lineTo(revealX2, revealY2);
    ctx.stroke();
    ctx.setLineDash([]);

    const markerR = Math.max(4, w / 120);
    ctx.fillStyle = 'rgba(50, 150, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(revealX1, revealY1, markerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(revealX2, revealY2, markerR, 0, Math.PI * 2);
    ctx.fill();

    const fontSize = Math.max(12, w / 30);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(220, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('The diagonal line is continuous', cx, h * 0.92);
  },
};
